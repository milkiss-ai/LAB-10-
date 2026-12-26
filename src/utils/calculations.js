export const USD_RATE = 83.45
export const DISCOUNT_THRESHOLD = 5000
export const DISCOUNT_RATE = 0.07
export const VAT_RATE = 0.2

export function usdToRub(usd) {
  return Math.round((Number(usd) || 0) * USD_RATE)
}

export function getCartSummary(items) {
  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0)
  const discount = subtotal >= DISCOUNT_THRESHOLD ? subtotal * DISCOUNT_RATE : 0
  const net = subtotal - discount
  const vat = net * VAT_RATE

  return {
    subtotal,
    discount,
    net,
    vat,
    total: net + vat,
  }
}
