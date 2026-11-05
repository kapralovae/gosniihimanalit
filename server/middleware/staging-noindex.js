
export default defineEventHandler((event) => {
  const host = getRequestHost(event)
    .toLowerCase()
    .split(':')[0]

  const isProduction =
    host === 'himanalit.ru' ||
    host === 'www.himanalit.ru'

  if (!isProduction) {
    setHeader(
      event,
      'X-Robots-Tag',
      'noindex, follow'
    )
  }
})
