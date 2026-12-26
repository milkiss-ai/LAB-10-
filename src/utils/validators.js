export const COMMENT_LIMIT = 200

export function validateFullName(value) {
  const clean = value.trim()
  if (!clean) return 'Укажите имя и фамилию'
  if (clean.length < 2) return 'Слишком короткое имя'
  return ''
}

export function validateEmail(value) {
  const clean = value.trim()
  if (!clean) return 'Укажите email'
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(clean)) return 'Некорректный email'
  return ''
}

export function validatePhone(value) {
  const digits = value.replace(/\D/g, '')
  if (!digits) return 'Укажите телефон'
  if (digits.length < 10) return 'Телефон должен содержать не менее 10 цифр'
  return ''
}

export function validateAddress(value) {
  const clean = value.trim()
  if (!clean) return 'Укажите адрес доставки'
  if (clean.length < 5) return 'Адрес слишком короткий'
  return ''
}

export function validateComment(value) {
  if (value.length > COMMENT_LIMIT) {
    return `Комментарий длиннее ${COMMENT_LIMIT} символов`
  }
  return ''
}

export function validatePriceRange(from, to) {
  const min = Number(from)
  const max = Number(to)
  const hasMin = from !== '' && !Number.isNaN(min)
  const hasMax = to !== '' && !Number.isNaN(max)

  if (hasMin && min < 0) return 'Цена не может быть отрицательной'
  if (hasMax && max < 0) return 'Цена не может быть отрицательной'
  if (hasMin && hasMax && min > max) return 'Минимальная цена больше максимальной'

  return ''
}
