import styles from './StatusView.module.css'

function StatusView({ kind, message, onRetry }) {
  if (kind === 'loading') {
    return (
      <p className={styles.status} role="status">
        <span className={styles.spinner} aria-hidden="true" />
        Загружаем данные…
      </p>
    )
  }

  if (kind === 'error') {
    return (
      <div className={styles.status} role="alert">
        <p className={styles.text}>{message || 'Не удалось загрузить данные'}</p>
        {onRetry && (
          <button className={styles.button} type="button" onClick={onRetry}>
            Повторить
          </button>
        )}
      </div>
    )
  }

  return <p className={styles.status}>{message || 'Ничего не найдено'}</p>
}

export default StatusView
