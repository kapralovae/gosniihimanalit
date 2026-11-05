
export default defineEventHandler(async (event) => {
  setHeader(
    event,
    'Content-Type',
    'application/xml; charset=utf-8'
  )

  const baseUrl = 'https://himanalit.ru'

  // Статические страницы
  
  const staticPaths = [
    // Главная
    '/',

    // Продукция
    '/produkciya',

    // Услуги
    '/uslugi',
    '/uslugi/analiticheskaya-himiya',
    '/uslugi/metrologiya-i-poverka',
    '/uslugi/ispytatelnaya-laboratory',
    '/uslugi/standartizaciya',
    '/uslugi/proizvodstvo',
    '/uslugi/arenda',

    // Конструкторское бюро
    '/konstruktorskoe-byuro',
    '/konstruktorskoe-byuro/centr-razrabotki-crtshk',
    '/konstruktorskoe-byuro/spravochnik-inzhenera',
    '/konstruktorskoe-byuro/biblioteka',
    '/konstruktorskoe-byuro/biblioteka-3d',

    // Об организации
    '/about/kontakty',
    '/about/istoriya',
    '/about/vakansii'
  ]


  // Получаем продукцию из существующего API
  const products = await event.$fetch('/api/products')

  if (!Array.isArray(products)) {
    throw createError({
      statusCode: 500,
      statusMessage: 'Invalid product list'
    })
  }

  // Формируем URL карточек продукции
  const productPaths = products
    .filter(product => product.slug || product.id != null)
    .map(product => {
      const slug = product.slug || product.id
      return `/produkciya/${encodeURIComponent(String(slug))}`
    })

  // Объединяем и убираем дубликаты
  const paths = [...new Set([
    ...staticPaths,
    ...productPaths
  ])]

  // Экранирование XML
  const escapeXml = (value) => {
    return value
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&apos;')
  }

  const urls = paths.map(path => `
  <url>
    <loc>${escapeXml(baseUrl + path)}</loc>
  </url>`).join('')

  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls}
</urlset>`
})
