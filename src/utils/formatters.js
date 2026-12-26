export function formatMoney(value) {
  return `${Math.round(Number(value) || 0).toLocaleString('ru-RU')} ₽`
}

export function formatRating(value) {
  return (Number(value) || 0).toLocaleString('ru-RU', { maximumFractionDigits: 1 })
}
