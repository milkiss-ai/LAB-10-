import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { productTranslation } from '../utils/productTranslations.js'

const STORAGE_KEY = 'cart'

const CartContext = createContext(null)

function loadCart() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY))
    if (!Array.isArray(saved)) return []

    return saved
      .filter((item) => item && typeof item.productId === 'number')
      .map((item) => ({
        productId: item.productId,
        title: productTranslation(item.productId)?.title ?? String(item.title ?? ''),
        price: Number(item.price) || 0,
        image: String(item.image ?? ''),
        quantity: Math.max(1, Number(item.quantity) || 1),
      }))
  } catch {
    return []
  }
}

export function CartProvider({ children }) {
  const [items, setItems] = useState(loadCart)

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items))
  }, [items])

  const addItem = useCallback((product) => {
    setItems((current) => {
      const existing = current.find((item) => item.productId === product.id)
      if (existing) {
        return current.map((item) =>
          item.productId === product.id ? { ...item, quantity: item.quantity + 1 } : item,
        )
      }

      return [
        ...current,
        {
          productId: product.id,
          title: product.title,
          price: product.price,
          image: product.image,
          quantity: 1,
        },
      ]
    })
  }, [])

  const changeQuantity = useCallback((productId, delta) => {
    setItems((current) =>
      current.map((item) =>
        item.productId === productId
          ? { ...item, quantity: Math.max(1, item.quantity + delta) }
          : item,
      ),
    )
  }, [])

  const removeItem = useCallback((productId) => {
    setItems((current) => current.filter((item) => item.productId !== productId))
  }, [])

  const clearCart = useCallback(() => {
    setItems([])
  }, [])

  const totalQuantity = useMemo(
    () => items.reduce((sum, item) => sum + item.quantity, 0),
    [items],
  )

  const value = useMemo(
    () => ({
      items,
      totalQuantity,
      addItem,
      changeQuantity,
      removeItem,
      clearCart,
    }),
    [items, totalQuantity, addItem, changeQuantity, removeItem, clearCart],
  )

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}

export function useCart() {
  const context = useContext(CartContext)

  if (!context) {
    throw new Error('useCart должен использоваться внутри CartProvider')
  }

  return context
}
