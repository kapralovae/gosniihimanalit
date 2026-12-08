export function productPreviewUrl(url) {
  if (typeof url !== 'string' || !url) return url

  const match = url.match(
    /^(.*\/(?:uploads|images\/products|api\/media\/products)\/)([^/?#]+)\.(png|jpe?g)([?#].*)?$/i
  )

  if (!match) return url

  return `${match[1]}previews/${match[2]}.webp${match[4] || ''}`
}

export function restoreOriginalImage(event, originalUrl) {
  const img = event?.target

  if (
    !img ||
    !originalUrl ||
    img.dataset.originalFallback === '1'
  ) return

  img.dataset.originalFallback = '1'
  img.src = originalUrl
}
