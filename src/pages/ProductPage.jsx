import { useEffect, useRef, useState } from 'react'
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom'
import { fetchProductById } from '../api/client.js'
import StatusView from '../components/StatusView/StatusView.jsx'
import { useCart } from '../context/CartContext.jsx'
import { categoryLabel } from '../utils/categories.js'
import { formatMoney, formatRating } from '../utils/formatters.js'
import { FALLBACK_IMAGE, handleImageError } from '../utils/images.js'
import styles from './ProductPage.module.css'

function ProductPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const location = useLocation()
  const { addItem } = useCart()

  const preview =
    location.state?.product && String(location.state.product.id) === String(id)
      ? location.state.product
      : null

  const [reloadKey, setReloadKey] = useState(0)
  const [loaded, setLoaded] = useState({ key: '', status: 'loading', product: null, error: '' })
  const [added, setAdded] = useState(false)
  const addedTimer = useRef(null)

  const requestKey = `${id}:${reloadKey}`
  const isCurrent = loaded.key === requestKey
  const status = isCurrent ? loaded.status : 'loading'
  const error = isCurrent ? loaded.error : ''
  const product = isCurrent ? loaded.product : preview

  useEffect(() => {
    return () => window.clearTimeout(addedTimer.current)
  }, [])

  useEffect(() => {
    const controller = new AbortController()
    let ignore = false

    fetchProductById(id, { signal: controller.signal })
      .then((data) => {
        if (ignore) return
        setLoaded({ key: requestKey, status: 'success', product: data, error: '' })
      })
      .catch((err) => {
        if (ignore || err.name === 'AbortError') return
        setLoaded({ key: requestKey, status: 'error', product: null, error: err.message })
      })

    return () => {
      ignore = true
      controller.abort()
    }
  }, [id, requestKey])

  function goBack() {
    if (location.key === 'default') navigate('/')
    else navigate(-1)
  }

  function handleAdd() {
    if (!product) return

    addItem(product)
    setAdded(true)
    window.clearTimeout(addedTimer.current)
    addedTimer.current = window.setTimeout(() => setAdded(false), 2000)
  }

  return (
    <div className={styles.page}>
      <div className={styles.toolbar}>
        <button className={styles.back} type="button" onClick={goBack}>
          ← Назад
        </button>
      </div>

      {status === 'loading' && !product && <StatusView kind="loading" />}

      {status === 'error' && (
        <StatusView kind="error" message={error} onRetry={() => setReloadKey((key) => key + 1)} />
      )}

      {product && status !== 'error' && (
        <article className={styles.card}>
          <div className={styles.media}>
            <img
              className={styles.image}
              src={product.image || FALLBACK_IMAGE}
              alt={product.title}
              onError={handleImageError}
            />
          </div>

          <div className={styles.info}>
            <p className={styles.category}>{categoryLabel(product.category)}</p>
            <h1 className={styles.title}>{product.title}</h1>

            <p className={styles.rating}>★ {formatRating(product.rating)}</p>

            <p className={styles.price}>{formatMoney(product.price)}</p>

            <p className={product.inStock ? styles.stock : styles.outOfStock}>
              {product.inStock ? 'В наличии' : 'Нет в наличии'}
            </p>

            <p className={styles.description}>{product.description}</p>

            <div className={styles.actions}>
              <button
                className={styles.add}
                type="button"
                onClick={handleAdd}
                disabled={!product.inStock}
              >
                {added ? 'Добавлено' : 'В корзину'}
              </button>

              <Link className={styles.link} to="/cart">
                Перейти в корзину
              </Link>
            </div>
          </div>
        </article>
      )}
    </div>
  )
}

export default ProductPage
