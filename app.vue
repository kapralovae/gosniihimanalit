<script setup>

const route = useRoute()
const requestUrl = useRequestURL()

const isProduction = [
  'himanalit.ru',
  'www.himanalit.ru'
].includes(requestUrl.hostname.toLowerCase())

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