import { categoryLabel } from '../../utils/categories.js'
import styles from './FilterBar.module.css'

function FilterBar({
  search,
  onSearchChange,
  categories,
  category,
  onCategoryChange,
  priceFrom,
  priceTo,
  onPriceFromChange,
  onPriceToChange,
  inStockOnly,
  onInStockChange,
  rangeError,
}) {
  return (
    <form className={styles.bar} onSubmit={(event) => event.preventDefault()} noValidate>
      <h2 className={styles.heading}>Фильтры</h2>

      <label className={styles.field}>
        <span className={styles.label}>Поиск</span>
        <input
          className={styles.input}
          type="search"
          value={search}
          onChange={(event) => onSearchChange(event.target.value)}
          placeholder="Например, тушь"
          aria-label="Поиск товаров по названию"
        />
      </label>

      <label className={styles.field}>
        <span className={styles.label}>Категория</span>
        <select
          className={styles.input}
          value={category}
          onChange={(event) => onCategoryChange(event.target.value)}
        >
          <option value="all">Все категории</option>
          {categories.map((item) => (
            <option key={item} value={item}>
              {categoryLabel(item)}
            </option>
          ))}
        </select>
      </label>

      <div className={styles.range}>
        <label className={styles.field}>
          <span className={styles.label}>Цена от</span>
          <input
            className={styles.input}
            type="number"
            inputMode="numeric"
            min="0"
            value={priceFrom}
            onChange={(event) => onPriceFromChange(event.target.value)}
            aria-invalid={Boolean(rangeError)}
          />
        </label>

        <label className={styles.field}>
          <span className={styles.label}>Цена до</span>
          <input
            className={styles.input}
            type="number"
            inputMode="numeric"
            min="0"
            value={priceTo}
            onChange={(event) => onPriceToChange(event.target.value)}
            aria-invalid={Boolean(rangeError)}
          />
        </label>
      </div>

      {rangeError && (
        <p className={styles.error} role="alert">
          {rangeError}
        </p>
      )}

      <label className={styles.checkbox}>
        <input
          type="checkbox"
          checked={inStockOnly}
          onChange={(event) => onInStockChange(event.target.checked)}
        />
        Только в наличии
      </label>
    </form>
  )
}

export default FilterBar
