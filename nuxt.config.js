export default defineNuxtConfig({
  compatibilityDate: '2026-09-01',
  
  devtools: { enabled: true },
  
  modules: [
    '@nuxtjs/tailwindcss',
    'nuxt-yandex-metrika',
  ],

  yandexMetrika: {
    id: '113805597', // <-- Замените на номер вашего счётчика из Метрики
    // webvisor: true, // Раскомментируйте, если нужен Вебвизор
    // clickmap: true, // Раскомментируйте, если нужна карта кликов
  },

  
  routeRules: {
    // Старые общие разделы
    '/nashi-uslugi': {
      redirect: { to: '/uslugi', statusCode: 301 }
    },

    '/nasha-produkciya': {
      redirect: { to: '/produkciya', statusCode: 301 }
    },

    // Контактная информация
    '/kontakty': {
      redirect: { to: '/about/kontakty', statusCode: 301 }
    },

    // Аренда помещений
    '/arenda': {
      redirect: { to: '/uslugi/arenda', statusCode: 301 }
    },

    // Вакансии
    '/vakansii': {
      redirect: { to: '/about/vakansii', statusCode: 301 }
    },

    // Об организации
    '/about': {
      redirect: { to: '/about/kontakty', statusCode: 301 }
    },

    // Поверка средств измерений
    '/poverka-sredstv-izmereniya': {
      redirect: {
        to: '/uslugi/metrologiya-i-poverka',
        statusCode: 301
      }
    },
    
    // Испытательная химико-аналитическая лаборатория (ИХАЛ)
    '/ispytatelnaya-himiko-analiticheskaya-laboratoriya-ihal-1': {
      redirect: {
        to: '/uslugi/analiticheskaya-himiya',
        statusCode: 301
      }
    },

    // Базовая испытательно-метрологическая лаборатория (БИМЛ)
    '/bazovaya-ispytatelno-metrologicheskaya-laboratoriya-biml': {
      redirect: {
        to: '/uslugi/ispytatelnaya-laboratory',
        statusCode: 301
      }
    },

    // Аттестация испытательного оборудования
    '/attestaciya-ispytatelnogo-oborudovaniya': {
      redirect: {
        to: '/uslugi/ispytatelnaya-laboratory',
        statusCode: 301
      }
    },


    '/ispytanie-sredstv-izmereniya-utverzhdenie-tipa': {
      redirect: {
        to: '/uslugi/metrologiya-i-poverka',
        statusCode: 301
      }
    },

    '/ispytaniya-na-vozdejstvie-klimaticheskih-faktorov-klimaticheskie-kamery': {
      redirect: {
        to: '/uslugi/ispytatelnaya-laboratory',
        statusCode: 301
      }
    },

    '/ispytaniya-na-vozdejstvie-mehanicheskih-faktorov-udarnyj-stend-vibrostend-1': {
      redirect: {
        to: '/uslugi/ispytatelnaya-laboratory',
        statusCode: 301
      }
    },

    '/ispytatelnaya-himiko-analiticheskaya-laboratoriya': {
      redirect: {
        to: '/uslugi/analiticheskaya-himiya',
        statusCode: 301
      }
    },

  },

  
  css: [
    '~/assets/css/main.css',
    '@fontsource/noto-serif-display/400.css',
    '@fontsource/noto-serif-display/600.css',
    '@fontsource/noto-serif-display/700.css'
  ],

  runtimeConfig: {
    // Приватные переменные (только для сервера)
    smtpHost: process.env.SMTP_HOST || 'smtp.yandex.ru',
    smtpPort: process.env.SMTP_PORT || '465',
    smtpUser: process.env.SMTP_USER,
    smtpPass: process.env.SMTP_PASS,
    mailTo: process.env.MAIL_TO,
    
    // Публичные (доступны на клиенте)
    public: {
      siteUrl: 'https://himanalit.ru',
      siteName: 'ГосНИИХиманалит',
      companyName: 'АО "ГосНИИХиманалит"'
    }
  },
  
  app: {
    head: {
      htmlAttrs: {
        lang: 'ru'
      },
      title: 'ГосНИИхиманалит - Научно-производственное предприятие',
      meta: [
        { charset: 'utf-8' },
        { name: 'viewport', content: 'width=device-width, initial-scale=1' },
        { 
          name: 'description', 
          content: 'ГосНИИХиманалит - производство, испытания, метрология, аналитическая химия' 
        }
      ],
      link: [
        { rel: 'icon', type: 'image/png', href: '/favicon.png' }
      ]
    }
  },

  nitro: {
    preset: 'node-server'
  }
})