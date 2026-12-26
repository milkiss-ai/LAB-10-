import { useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { useCart } from '../context/CartContext.jsx'
import { getCartSummary } from '../utils/calculations.js'
import { formatMoney } from '../utils/formatters.js'
import {
  COMMENT_LIMIT,
  validateAddress,
  validateComment,
  validateEmail,
  validateFullName,
  validatePhone,
} from '../utils/validators.js'
import styles from './CheckoutPage.module.css'

const EMPTY_FORM = {
  fullName: '',
  email: '',
  phone: '',
  address: '',
  deliveryType: 'courier',
  comment: '',
}

const FIELD_ORDER = ['fullName', 'email', 'phone', 'address']

function CheckoutPage() {
  const { items, clearCart } = useCart()
  const summary = useMemo(() => getCartSummary(items), [items])

  const [form, setForm] = useState(EMPTY_FORM)
  const [touched, setTouched] = useState({})
  const [submitted, setSubmitted] = useState(false)
  const [order, setOrder] = useState(null)

  const inputs = useRef({})

  const errors = useMemo(
    () => ({
      fullName: validateFullName(form.fullName),
      email: validateEmail(form.email),
      phone: validatePhone(form.phone),
      address: validateAddress(form.address),
      comment: validateComment(form.comment),
    }),
    [form],
  )

  const hasErrors = FIELD_ORDER.some((name) => errors[name])

  function showError(name) {
    return Boolean(errors[name]) && (submitted || Boolean(touched[name]))
  }

  function handleChange(name) {
    return (event) => {
      setForm((current) => ({ ...current, [name]: event.target.value }))
    }
  }

  function handleBlur(name) {
    return () => {
      setTouched((current) => ({ ...current, [name]: true }))
    }
  }

  function handleSubmit(event) {
    event.preventDefault()
    setSubmitted(true)

    if (hasErrors) {
      const firstInvalid = FIELD_ORDER.find((name) => errors[name])
      inputs.current[firstInvalid]?.focus()
      return
    }

    setOrder({
      number: `TM-${String(Date.now()).slice(-6)}`,
      total: summary.total,
      fullName: form.fullName.trim(),
      deliveryType: form.deliveryType,
    })
    clearCart()
  }

  if (order) {
    return (
      <section className={styles.success}>
        <h1 className={styles.title}>Заказ оформлен</h1>
        <p className={styles.lead}>
          Номер заказа <strong>{order.number}</strong>, сумма{' '}
          <strong>{formatMoney(order.total)}</strong>.
        </p>
        <p className={styles.lead}>
          {order.deliveryType === 'pickup' ? 'Самовывоз' : 'Доставка курьером'} —{' '}
          {order.fullName}.
        </p>
        <Link className={styles.primary} to="/">
          Вернуться в каталог
        </Link>
      </section>
    )
  }

  if (items.length === 0) {
    return (
      <section className={styles.success}>
        <h1 className={styles.title}>Корзина пуста</h1>
        <p className={styles.lead}>Оформить заказ можно после добавления товаров.</p>
        <Link className={styles.primary} to="/">
          Перейти в каталог
        </Link>
      </section>
    )
  }

  return (
    <div className={styles.page}>
      <form className={styles.form} onSubmit={handleSubmit} noValidate>
        <h1 className={styles.title}>Оформление заказа</h1>

        <label className={styles.field}>
          <span className={styles.label}>Имя и фамилия</span>
          <input
            ref={(element) => {
              inputs.current.fullName = element
            }}
            className={styles.input}
            type="text"
            value={form.fullName}
            onChange={handleChange('fullName')}
            onBlur={handleBlur('fullName')}
            aria-invalid={showError('fullName')}
            aria-describedby={showError('fullName') ? 'fullName-error' : undefined}
          />
          {showError('fullName') && (
            <span className={styles.error} id="fullName-error" role="alert">
              {errors.fullName}
            </span>
          )}
        </label>

        <label className={styles.field}>
          <span className={styles.label}>Email</span>
          <input
            ref={(element) => {
              inputs.current.email = element
            }}
            className={styles.input}
            type="email"
            value={form.email}
            onChange={handleChange('email')}
            onBlur={handleBlur('email')}
            aria-invalid={showError('email')}
            aria-describedby={showError('email') ? 'email-error' : undefined}
          />
          {showError('email') && (
            <span className={styles.error} id="email-error" role="alert">
              {errors.email}
            </span>
          )}
        </label>

        <label className={styles.field}>
          <span className={styles.label}>Телефон</span>
          <input
            ref={(element) => {
              inputs.current.phone = element
            }}
            className={styles.input}
            type="tel"
            value={form.phone}
            onChange={handleChange('phone')}
            onBlur={handleBlur('phone')}
            aria-invalid={showError('phone')}
            aria-describedby={showError('phone') ? 'phone-error' : undefined}
          />
          {showError('phone') && (
            <span className={styles.error} id="phone-error" role="alert">
              {errors.phone}
            </span>
          )}
        </label>

        <label className={styles.field}>
          <span className={styles.label}>Адрес доставки</span>
          <input
            ref={(element) => {
              inputs.current.address = element
            }}
            className={styles.input}
            type="text"
            value={form.address}
            onChange={handleChange('address')}
            onBlur={handleBlur('address')}
            aria-invalid={showError('address')}
            aria-describedby={showError('address') ? 'address-error' : undefined}
          />
          {showError('address') && (
            <span className={styles.error} id="address-error" role="alert">
              {errors.address}
            </span>
          )}
        </label>

        <label className={styles.field}>
          <span className={styles.label}>Способ получения</span>
          <select
            className={styles.input}
            value={form.deliveryType}
            onChange={handleChange('deliveryType')}
          >
            <option value="courier">Доставка курьером</option>
            <option value="pickup">Самовывоз</option>
          </select>
        </label>

        <label className={styles.field}>
          <span className={styles.label}>Комментарий к заказу</span>
          <textarea
            className={styles.textarea}
            rows={3}
            value={form.comment}
            onChange={handleChange('comment')}
            aria-invalid={showError('comment')}
            aria-describedby={`comment-counter${showError('comment') ? ' comment-error' : ''}`}
          />
          {showError('comment') && (
            <span className={styles.error} id="comment-error" role="alert">
              {errors.comment}
            </span>
          )}
          <span className={styles.counter} id="comment-counter">
            {form.comment.length} / {COMMENT_LIMIT}
          </span>
        </label>

        <button className={styles.primary} type="submit">
          Подтвердить заказ
        </button>
      </form>

      <aside className={styles.summary}>
        <h2 className={styles.summaryTitle}>Ваш заказ</h2>

        <ul className={styles.list}>
          {items.map((item) => (
            <li className={styles.row} key={item.productId}>
              <span>
                {item.title} × {item.quantity}
              </span>
              <span>{formatMoney(item.price * item.quantity)}</span>
            </li>
          ))}
        </ul>

        <dl className={styles.rows}>
          <div className={styles.row}>
            <dt>Сумма</dt>
            <dd>{formatMoney(summary.subtotal)}</dd>
          </div>
          <div className={styles.row}>
            <dt>Скидка</dt>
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
      </aside>
    </div>
  )
}

export default CheckoutPage
