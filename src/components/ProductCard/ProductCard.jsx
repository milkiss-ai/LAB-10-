import { Link } from 'react-router-dom'
import { categoryLabel } from '../../utils/categories.js'
import { formatMoney, formatRating } from '../../utils/formatters.js'
import { FALLBACK_IMAGE, handleImageError } from '../../utils/images.js'
import styles from './ProductCard.module.css'

function ProductCard({ product }) {
  return (
    <article className={styles.card}>
      <Link className={styles.media} to={`/product/${product.id}`} state={{ product }}>
        <img
          className={styles.image}
          src={product.image || FALLBACK_IMAGE}
          alt={product.title}
          loading="lazy"
          onError={handleImageError}
        />
      </Link>

      <div className={styles.body}>
        <p className={styles.category}>{categoryLabel(product.category)}</p>

        <h3 className={styles.title}>
          <Link className={styles.titleLink} to={`/product/${product.id}`} state={{ product }}>
            {product.title}
          </Link>
        </h3>

        <div className={styles.meta}>
          <span className={styles.price}>{formatMoney(product.price)}</span>
          <span className={styles.rating} aria-label={`Рейтинг ${formatRating(product.rating)}`}>
            ★ {formatRating(product.rating)}
          </span>
        </div>

        <p className={product.inStock ? styles.stock : styles.outOfStock}>
          {product.inStock ? 'В наличии' : 'Нет в наличии'}
        </p>
      </div>
    </article>
  )
}

export default ProductCard
