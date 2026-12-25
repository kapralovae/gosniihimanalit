<script setup>

const route = useRoute()
const requestUrl = useRequestURL()

const isProduction = [
  'himanalit.ru',
  'www.himanalit.ru'
].includes(requestUrl.hostname.toLowerCase())

// Open Graph — предпросмотр ссылок
useHead(() => {
  const path = route.path === '/'
    ? '/'
    : route.path.replace(/\/+$/, '')

  if (!isProduction ||
      path === '/admin' ||
      path.startsWith('/admin/') ||
      path === '/error') {
    return {}
  }

  const title = 'АО «ГосНИИхиманалит» — официальный сайт'
  const description = 'Разработка и производство приборов химического контроля, аналитическая химия, испытания и метрология.'
  const image = 'https://himanalit.ru/images/og-image.jpg'

  return {
    meta: [
      { property: 'og:type', content: 'website' },
      { property: 'og:locale', content: 'ru_RU' },
      { property: 'og:site_name', content: 'АО «ГосНИИхиманалит»' },
      { property: 'og:title', content: title },
      { property: 'og:description', content: description },
      { property: 'og:url', content: `https://himanalit.ru${path}` },
      { property: 'og:image', content: image },
      { property: 'og:image:type', content: 'image/jpeg' },
      { property: 'og:image:width', content: '1200' },
      { property: 'og:image:height', content: '630' },
      { property: 'og:image:alt', content: 'Герб и название АО ГосНИИхиманалит' },
      { name: 'twitter:card', content: 'summary_large_image' },
      { name: 'twitter:title', content: title },
      { name: 'twitter:description', content: description },
      { name: 'twitter:image', content: image }
    ]
  }
})

useHead(() => {
  const path = route.path === '/'
    ? '/'
    : route.path.replace(/\/+$/, '')

  const isTechnicalPage =
    path === '/admin' ||
    path.startsWith('/admin/') ||
    path === '/error'

  return {
    link: isProduction && !isTechnicalPage
      ? [
          {
            rel: 'canonical',
            href: `https://himanalit.ru${path}`
          }
        ]
      : [],

    meta: isTechnicalPage
      ? [
          {
            name: 'robots',
            content: 'noindex, nofollow'
          }
        ]
      : []
  }
})

</script>

<template>
  <NuxtLayout>
    <NuxtPage />
  </NuxtLayout>
</template>