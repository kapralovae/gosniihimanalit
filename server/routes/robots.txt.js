import {
  defineEventHandler,
  getHeader,
  setHeader
} from 'h3'

export default defineEventHandler((event) => {
  const host = String(
    getHeader(event, 'host') || ''
  ).toLowerCase().split(':')[0]

  const isProduction =
    host === 'himanalit.ru' ||
    host === 'www.himanalit.ru'

  setHeader(
    event,
    'Content-Type',
    'text/plain; charset=utf-8'
  )

  if (!isProduction) {
    return [
      'User-agent: *',
      'Allow: /'
    ].join('\n') + '\n'
  }

  return [
    'User-agent: *',
    'Disallow:',
    '',
    'Sitemap: https://himanalit.ru/sitemap.xml'
  ].join('\n') + '\n'
})