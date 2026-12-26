import { useEffect, useMemo, useState } from 'react'
import { fetchProducts, searchProducts } from '../api/client.js'
import FilterBar from '../components/FilterBar/FilterBar.jsx'
import ProductCard from '../components/ProductCard/ProductCard.jsx'
import StatusView from '../components/StatusView/StatusView.jsx'
import { useDebounce } from '../hooks/useDebounce.js'
import { validatePriceRange } from '../utils/validators.js'
import styles from './HomePage.module.css'

const EMPTY_PRODUCTS = []

function HomePage() {
  const [search, setSearch] = useState('')
  const debouncedSearch = useDebounce(search, 300)

  const [category, setCategory] = useState('all')
  const [priceFrom, setPriceFrom] = useState('')
  const [priceTo, setPriceTo] = useState('')
  const [inStockOnly, setInStockOnly] = useState(false)

  const [categories, setCategories] = useState([])
  const [reloadKey, setReloadKey] = useState(0)
  const [loaded, setLoaded] = useState({
    key: '',
    status: 'loading',
    products: EMPTY_PRODUCTS,
    error: '',
  })

  const requestKey = `${debouncedSearch}:${reloadKey}`
  const isCurrent = loaded.key === requestKey
  const status = isCurrent ? loaded.status : 'loading'
  const error = isCurrent ? loaded.error : ''
  const products = isCurrent ? loaded.products : EMPTY_PRODUCTS

  useEffect(() => {
    const controller = new AbortController()
    let ignore = false

    const request = debouncedSearch
      ? searchProducts(debouncedSearch, { signal: controller.signal })
      : fetchProducts({ signal: controller.signal })

    request
      .then((list) => {
        if (ignore) return

        setLoaded({ key: requestKey, status: 'success', products: list, error: '' })
        if (!debouncedSearch) {
          setCategories([...new Set(list.map((product) => product.category))].sort())
        }
      })
      .catch((err) => {
        if (ignore || err.name === 'AbortError') return
        setLoaded({ key: requestKey, status: 'error', products: EMPTY_PRODUCTS, error: err.message })
      })

    return () => {
      ignore = true
      controller.abort()
    }
  }, [debouncedSearch, requestKey])

  const rangeError = validatePriceRange(priceFrom, priceTo)

  const filtered = useMemo(() => {
    const min = priceFrom === '' ? null : Number(priceFrom)
    const max = priceTo === '' ? null : Number(priceTo)
    const useRange = !rangeError

    return products.filter((product) => {
      if (category !== 'all' && product.category !== category) return false
      if (inStockOnly && !product.inStock) return false
      if (useRange) {
        if (min !== null && product.price < min) return false
        if (max !== null && product.price > max) return false
      }
      return true
    })
  }, [products, category, inStockOnly, priceFrom, priceTo, rangeError])

  return (
    <div className={styles.page}>
      <section className={styles.head}>
        <h1 className={styles.title}>Каталог товаров</h1>

        {status === 'success' && filtered.length > 0 && (
          <p className={styles.count}>
            Найдено: {filtered.length} из {products.length}
          </p>
        )}
      </section>

      <aside className={styles.sidebar}>
        <FilterBar
          search={search}
          onSearchChange={setSearch}
          categories={categories}
          category={category}
          onCategoryChange={setCategory}
          priceFrom={priceFrom}
          priceTo={priceTo}
          onPriceFromChange={setPriceFrom}
          onPriceToChange={setPriceTo}
          inStockOnly={inStockOnly}
          onInStockChange={setInStockOnly}
          rangeError={rangeError}
        />
      </aside>

      <section className={styles.products} aria-live="polite">
        {status === 'loading' && <StatusView kind="loading" />}

        {status === 'error' && (
          <StatusView kind="error" message={error} onRetry={() => setReloadKey((key) => key + 1)} />
        )}

        {status === 'success' && filtered.length === 0 && (
          <StatusView kind="empty" message="По вашим фильтрам ничего не найдено" />
        )}

        {status === 'success' && filtered.length > 0 && (
          <div className={styles.grid}>
            {filtered.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </section>
    </div>
  )
}

export default HomePage
