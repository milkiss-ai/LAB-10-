import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import { useCart } from '../context/CartContext.jsx'
import { DISCOUNT_RATE, DISCOUNT_THRESHOLD, getCartSummary } from '../utils/calculations.js'
import { formatMoney } from '../utils/formatters.js'
import { FALLBACK_IMAGE, handleImageError } from '../utils/images.js'
import styles from './CartPage.module.css'

function CartPage() {
  const { items, changeQuantity, removeItem, clearCart } = useCart()
  const summary = useMemo(() => getCartSummary(items), [items])

  if (items.length === 0) {
    return (
      <section className={styles.empty}>
        <h1 className={styles.title}>Корзина пуста</h1>
        <p className={styles.lead}>Добавьте товары из каталога — они появятся здесь.</p>
        <Link className={styles.primary} to="/">
          Перейти в каталог
        </Link>
      </section>
    )
  }

  return (
    <div className={styles.page}>
      <section className={styles.list}>
        <h1 className={styles.title}>Корзина</h1>

        <ul className={styles.items}>
          {items.map((item) => (
            <li className={styles.item} key={item.productId}>
              <img
                className={styles.image}
                src={item.image || FALLBACK_IMAGE}
                alt={item.title}
                onError={handleImageError}
              />

              <div className={styles.info}>
                <Link className={styles.itemTitle} to={`/product/${item.productId}`}>
                  {item.title}
                </Link>
                <p className={styles.price}>{formatMoney(item.price)} за шт.</p>

                <div className={styles.quantity}>
                  <button
                    className={styles.qtyButton}
                    type="button"
                    onClick={() => changeQuantity(item.productId, -1)}
                    aria-label={`Уменьшить количество «${item.title}»`}
                  >
                    −
                  </button>
                  <span className={styles.qtyValue} aria-label="Количество">
                    {item.quantity}
                  </span>
                  <button
                    className={styles.qtyButton}
                    type="button"
                    onClick={() => changeQuantity(item.productId, 1)}
                    aria-label={`Увеличить количество «${item.title}»`}
                  >
                    +
                  </button>

                  <button
                    className={styles.remove}
                    type="button"
                    onClick={() => removeItem(item.productId)}
                  >
                    Удалить
                  </button>
                </div>
              </div>

              <p className={styles.lineTotal}>{formatMoney(item.price * item.quantity)}</p>
            </li>
          ))}
        </ul>
      </section>

      <aside className={styles.summary}>
        <h2 className={styles.summaryTitle}>Итого</h2>

        <dl className={styles.rows}>
          <div className={styles.row}>
            <dt>Сумма</dt>
            <dd>{formatMoney(summary.subtotal)}</dd>
          </div>

          <div className={styles.row}>
            <dt>
              Скидка {Math.round(DISCOUNT_RATE * 100)}%{' '}
              <span className={styles.hint}>от {formatMoney(DISCOUNT_THRESHOLD)}</span>
            </dt>
            <dd>{summary.discount > 0 ? `−${formatMoney(summary.discount)}` : '—'}</dd>
          </div>

          <div className={styles.row}>
            <dt>НДС 20%</dt>
            <dd>{formatMoney(summary.vat)}</dd>
          </div>

          <div className={`${styles.row} ${styles.totalRow}`}>
            <dt>К оплате</dt>
            <dd>{formatMoney(summary.total)}</dd>
          </div>
        </dl>

        <Link className={styles.primary} to="/checkout">
          Оформить заказ
        </Link>

        <button className={styles.clear} type="button" onClick={clearCart}>
          Очистить корзину
        </button>
      </aside>
    </div>
  )
}

export default CartPage
