export const FALLBACK_IMAGE = '/placeholder.svg'

export function proxiedImage(url) {
  if (!url) return ''

  try {
    const parsed = new URL(url)
    if (parsed.hostname.endsWith('dummyjson.com')) {
      return `/cdn-images${parsed.pathname}${parsed.search}`
    }
  } catch {
    return url
  }

  return url
}

export function handleImageError(event) {
  const image = event.currentTarget
  if (image.dataset.fallback) return

  image.dataset.fallback = 'true'
  image.src = FALLBACK_IMAGE
}
