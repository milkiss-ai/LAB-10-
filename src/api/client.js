import { usdToRub } from '../utils/calculations.js'
import { proxiedImage } from '../utils/images.js'
import { productTranslation } from '../utils/productTranslations.js'

const BASE_URL = (import.meta.env.VITE_API_BASE_URL || 'https://dummyjson.com').replace(/\/$/, '')
const REQUEST_TIMEOUT_MS = 10000
const RETRY_DELAY_MS = 600
const MAX_ATTEMPTS = 2

function abortError() {
  return new DOMException('Запрос отменён', 'AbortError')
}

function wait(ms, signal) {
  return new Promise((resolve, reject) => {
    if (signal?.aborted) {
      reject(abortError())
      return
    }

    function onAbort() {
      clearTimeout(timer)
      reject(abortError())
    }

    const timer = setTimeout(() => {
      signal?.removeEventListener('abort', onAbort)
      resolve()
    }, ms)

    signal?.addEventListener('abort', onAbort, { once: true })
  })
}

async function requestOnce(url, signal) {
  if (signal?.aborted) throw abortError()

  const controller = new AbortController()
  let timedOut = false

  const timer = setTimeout(() => {
    timedOut = true
    controller.abort()
  }, REQUEST_TIMEOUT_MS)

  const onAbort = () => controller.abort()
  signal?.addEventListener('abort', onAbort, { once: true })

  try {
    return await fetch(url, { signal: controller.signal })
  } catch (error) {
    if (timedOut) throw new Error('Ошибка сети: сервер не ответил вовремя')
    if (signal?.aborted) throw abortError()
    throw error
  } finally {
    clearTimeout(timer)
    signal?.removeEventListener('abort', onAbort)
  }
}

async function request(path, { signal } = {}) {
  const url = `${BASE_URL}${path}`
  let lastError = null

  for (let attempt = 0; attempt < MAX_ATTEMPTS; attempt += 1) {
    try {
      const response = await requestOnce(url, signal)

      if (response.status === 404) {
        throw new Error('Товар не найден')
      }

      if (!response.ok) {
        throw new Error(`Ошибка сети: сервер ответил ${response.status}`)
      }

      return await response.json()
    } catch (error) {
      if (error.name === 'AbortError') throw error
      if (error.message === 'Товар не найден' || error.message.startsWith('Ошибка сети: сервер ответил')) {
        throw error
      }

      lastError = error

      if (attempt < MAX_ATTEMPTS - 1) {
        await wait(RETRY_DELAY_MS, signal)
      }
    }
  }

  throw lastError?.message?.startsWith('Ошибка сети')
    ? lastError
    : new Error('Ошибка сети: не удалось связаться с сервером')
}

function mapProduct(raw) {
  const translated = productTranslation(raw.id)

  return {
    id: raw.id,
    title: translated?.title ?? raw.title,
    category: raw.category,
    price: usdToRub(raw.price),
    inStock: Number(raw.stock) > 0,
    rating: Number(raw.rating) || 0,
    image: proxiedImage(raw.thumbnail || raw.images?.[0] || ''),
    description: translated?.description ?? raw.description ?? '',
  }
}

function mapList(data) {
  return Array.isArray(data.products) ? data.products.map(mapProduct) : []
}

const CYRILLIC = /[а-яё]/i
let fullCatalog = null

async function fetchFullCatalog({ signal } = {}) {
  if (fullCatalog) return fullCatalog

  const data = await request('/products?limit=0', { signal })
  fullCatalog = mapList(data)
  return fullCatalog
}

export async function fetchProducts({ signal } = {}) {
  if (signal?.aborted) throw abortError()

  return fetchFullCatalog({ signal })
}

export async function searchProducts(query, { signal } = {}) {
  const clean = query.trim()

  if (!clean) return fetchProducts({ signal })

  if (CYRILLIC.test(clean)) {
    if (signal?.aborted) throw abortError()

    const catalog = await fetchFullCatalog({ signal })
    const needle = clean.toLowerCase()

    return catalog.filter((product) => product.title.toLowerCase().includes(needle))
  }

  const data = await request(`/products/search?q=${encodeURIComponent(clean)}&limit=100`, { signal })
  return mapList(data)
}

export async function fetchProductById(id, { signal } = {}) {
  const data = await request(`/products/${encodeURIComponent(id)}`, { signal })
  return mapProduct(data)
}
