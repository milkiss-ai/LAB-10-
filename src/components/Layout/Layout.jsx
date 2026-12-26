import { Link, NavLink, Outlet } from 'react-router-dom'
import { useCart } from '../../context/CartContext.jsx'
import styles from './Layout.module.css'

function Layout() {
  const { totalQuantity } = useCart()

  return (
    <div className={styles.shell}>
      <header className={styles.header}>
        <Link className={styles.logo} to="/">
          <img className={styles.logoImage} src="/logo.svg" alt="Маркет" />
        </Link>

        <nav className={styles.nav} aria-label="Разделы сайта">
          <NavLink
            className={({ isActive }) => `${styles.navLink}${isActive ? ` ${styles.active}` : ''}`}
            to="/"
            end
          >
            Каталог
          </NavLink>

          <NavLink
            className={({ isActive }) => `${styles.navLink}${isActive ? ` ${styles.active}` : ''}`}
            to="/cart"
          >
            Корзина
            {totalQuantity > 0 && <span className={styles.badge}>{totalQuantity}</span>}
          </NavLink>
        </nav>
      </header>

      <main className={styles.main}>
        <Outlet />
      </main>

      <footer className={styles.footer}>
        Итоговый проект по дисциплине «Разработка web-приложений» · Вариант 1. Каталог
        загружается с dummyjson.com.
      </footer>
    </div>
  )
}

export default Layout
