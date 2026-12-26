import { Link } from 'react-router-dom'
import styles from './NotFoundPage.module.css'

function NotFoundPage() {
  return (
    <section className={styles.page}>
      <p className={styles.code}>404</p>
      <h1 className={styles.title}>Страница не найдена</h1>
      <p className={styles.lead}>Такого адреса нет — возможно, ссылка устарела.</p>
      <Link className={styles.link} to="/">
        Вернуться в каталог
      </Link>
    </section>
  )
}

export default NotFoundPage
