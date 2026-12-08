<template>
  <div class="home-page academic-home">
    <h1 class="visually-hidden">
      АО «ГосНИИхиманалит» — научно-производственное предприятие
    </h1>
    <section class="hero-block">
      <!-- Карусель -->
      <div class="carousel-section">
        <div class="container">
          <h2 class="carousel-title">Продукция</h2>
        </div>
        <div class="carousel-wrapper">
          <SimpleCarousel :slides="slides" :interval="5000" />
        </div>
      </div>

      <!-- Услуги -->
      <div class="services-section">
        <div class="container">
          <h2 class="services-title">Услуги</h2>
          <ServicesCarousel :services="services" :interval="5000" :visible-count="3" />
        </div>
      </div>

      <!-- ГАЛЕРЕЯ ПРОЦЕССА -->
      <!-- <div class="gallery-section">
        <div class="container">
          <GalleryCarousel :images="processImages" :interval="6000" />
        </div>
      </div> -->
    
    

      <!-- Об организации -->
      <!-- <section class="about-section block">
        <div class="container">
          <h2 class="section-title">Об организации</h2>
          <div class="about-content">
            <p>
              <strong>АО «ГосНИИхиманалит»</strong> — научно-производственное предприятие,
              специализирующееся на разработке и производстве технических средств
              химического контроля, проведении испытаний и метрологических работ.
            </p>
            <p>
              Предприятие основано в 1936 году и с тех пор является одним из ведущих
              центров в области аналитического приборостроения и химического анализа
              в России.
            </p>
            <p>
              Мы выполняем полный цикл работ: от научных исследований и проектирования
              до серийного производства и сервисного обслуживания.
            </p>
            <NuxtLink to="/about/kontakty"  class="about-link">
              Подробнее о нас →
            </NuxtLink>
          </div>
        </div>
      </section> -->
    </section>
    <!-- Наши партнеры -->
    <div class="partners-section">
      <div class="container">
        <h2 class="partners-title">Наши партнеры</h2>
        
        <PartnersCarousel :partners="partners" :interval="5000" :visible-count="6" />
      </div>
    </div>
  </div>
</template>

<script setup>
useHead({
  link: [
    {
      rel: 'preload',
      as: 'image',
      href: '/images/academic-lab-bg.webp',
      fetchpriority: 'high'
    }
  ]
})
import { productPreviewUrl } from '~/utils/productImage.js'
import { computed } from 'vue'
import ServicesCarousel from '~/components/ServicesCarousel.vue'
import ProcessCarousel from '~/components/GalleryCarousel.vue'


const partners = [
  { name: 'Газпром', logo: '/images/partners/gazprom.webp' },
  { name: 'Роснефть', logo: '/images/partners/rosneft.webp' },
  { name: 'Транснефть', logo: '/images/partners/transneft.webp' },
  { name: 'Роспотребнадзор', logo: '/images/partners/rospotreb.webp' },
  { name: 'Росаккредитация', logo: '/images/partners/fsa_spb.webp' },
  { name: 'Лукойл', logo: '/images/partners/lukoil.webp' },
  { name: 'МОРФ', logo: '/images/partners/morf.webp' },
  { name: 'Минпромторг', logo: '/images/partners/minpromtorg_logo.webp' },
  { name: 'Росгвардия', logo: '/images/partners/rosgvardiya.webp' },
  { name: 'РЖД', logo: '/images/partners/rzd.webp' },
  { name: 'Росатом', logo: '/images/partners/rosatom.webp' },
  { name: 'МЧС', logo: '/images/partners/mchs.webp' }
]

const services = [
  {
    title: 'Испытательная лаборатория',
    path: '/uslugi/ispytatelnaya-laboratory',
    image: '/images/services/02_testing.webp'
  },
  {
    title: 'Метрология и поверка средств измерений',
    path: '/uslugi/metrologiya-i-poverka',
    image: '/images/services/01_metrology.webp'
  },
  {
    title: 'Аналитическая химия',
    path: '/uslugi/analiticheskaya-himiya',
    image: '/images/services/03_analytical_chemistry.webp'
  },
  {
    title: 'Разработка приборов и систем',
    path: '/konstruktorskoe-byuro',
    image: '/images/services/04_instrument_development.webp'
  },
  {
    title: 'Разработка стандартов',
    path: '/uslugi/standartizaciya',
    image: '/images/services/06_standards.webp'
  },
  {
    title: 'Производство',
    path: '/uslugi/proizvodstvo',
    image: '/images/services/05_manufacturing.webp'
  },
  {
    title: 'Аренда',
    path: '/uslugi/arenda',
    image: '/images/services/07_premises_rental.webp'
  }
]

const processImages = [
  '/images/process/photo-1.png',
  '/images/process/photo-2.png',
  '/images/process/photo-3.png',
  '/images/process/photo-4.png',
  '/images/process/photo-5.png',
  '/images/process/photo-6.png',
  '/images/process/photo-7.png',

]

const { data: carouselProducts } = await useFetch('/api/products/carousel')

const slides = computed(() => {
  if (!carouselProducts.value?.length) return []
  return carouselProducts.value.map(p => ({
    id: p.id,
    image: productPreviewUrl(p.image_url),
    originalImage: p.image_url,
    title: p.title,
    link: `/produkciya/${p.slug || p.id}`
  }))
})


useSeoMeta({
  title: 'ГосНИИХиманалит — разработка приборов, испытания и метрология',
  description: 'АО «ГосНИИХиманалит»: разработка и производство приборов химического контроля, аналитическая химия, испытания и поверка средств измерений.'
})


</script>

<style scoped>
/* ==========================================
   ОБЩАЯ СТРУКТУРА
   ========================================== */

.visually-hidden {
  position: absolute;
  width: 1px;
  height: 1px;
  margin: -1px;
  padding: 0;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  white-space: nowrap;
  border: 0;
}

.home-page {
  min-height: 100vh;
  background: var(--academic-ivory, #f3ebd9);
}

.container {
  width: 100%;
  max-width: 1320px;
  margin: 0 auto;
  padding: 0 20px;
  box-sizing: border-box;
}


/* ==========================================
   ОБЩИЙ ФОН ПРОДУКЦИИ И УСЛУГ
   ========================================== */

.hero-block {
  position: relative;
  display: flow-root;
  isolation: isolate;
  overflow: hidden;
  width: 100%;
  padding: 38px 0 34px;
  background: #303437;
}

.hero-block::before {
  content: '';
  position: absolute;
  inset: 0;
  z-index: 0;
  background-image: url('/images/academic-lab-bg.webp');
  background-size: cover;
  background-position: left center;
  background-repeat: no-repeat;
  opacity: 0.95;
  pointer-events: none;
}

.hero-block::after {
  content: '';
  position: absolute;
  inset: 0;
  z-index: 0;
  background: linear-gradient(
    90deg,
    rgba(19, 24, 26, 0.35),
    rgba(37, 41, 43, 0.05) 55%,
    rgba(19, 24, 26, 0.18)
  );
  pointer-events: none;
}

.hero-block > * {
  position: relative;
  z-index: 1;
}


/* ==========================================
   ЗАГОЛОВКИ
   ========================================== */

.carousel-title,
.services-title {
  margin: 0 0 18px;
  padding-bottom: 10px;
  color: var(--academic-ivory, #f3ebd9);
  font-family: 'PT Serif', serif;
  font-size: clamp(2rem, 3vw, 2.8rem);
  font-weight: 400;
  line-height: 1.1;
  letter-spacing: -0.02em;
  text-align: left;
  border-bottom: 1px solid rgba(243, 235, 217, 0.7);
}


/* ==========================================
   ПРОДУКЦИЯ
   ========================================== */

.carousel-section {
  padding: 0 0 32px;
  background: transparent;
}

.carousel-wrapper {
  width: 100%;
  min-width: 0;
}


/* ==========================================
   УСЛУГИ
   ========================================== */

.services-section {
  padding: 22px 0 0;
  background: transparent;
}

.services-title {
  margin-bottom: 14px;
}


/* ==========================================
   НАШИ ПАРТНЁРЫ
   ========================================== */

.partners-section {
  position: relative;
  padding: 48px 0 54px;
  background: var(--academic-ivory, #f3ebd9);
  border-top: 1px solid #c9c4b8;
  border-bottom: 1px solid #d6d1c5;
}

.partners-title {
  position: relative;
  margin: 0 0 28px;
  padding-bottom: 14px;

  color: var(--academic-green, #103d33);
  font-family: 'PT Serif', serif;
  font-size: clamp(2rem, 3vw, 2.8rem);
  font-weight: 400;
  line-height: 1.1;
  letter-spacing: -0.02em;
  text-align: left;

  border-bottom: 1px solid #b7b2a5;
}





/* ==========================================
   ПЛАНШЕТЫ
   ========================================== */

@media (max-width: 1024px) {
  .hero-block {
    padding-top: 30px;
  }

  .carousel-section {
    padding-bottom: 28px;
  }

  .services-section {
    padding-top: 24px;
  }

  .partners-section {
    padding: 38px 0 44px;
  }
}


/* ==========================================
   МОБИЛЬНЫЕ УСТРОЙСТВА
   ========================================== */

@media (max-width: 768px) {
  .container {
    padding: 0 16px;
  }

  .hero-block {
    padding: 24px 0;
  }

  .hero-block::before {
    background-position: left center;
    opacity: 0.45;
  }

  .carousel-section {
    padding-bottom: 24px;
  }

  .carousel-title,
  .services-title {
    margin-bottom: 14px;
    font-size: 2rem;
  }

  .services-section {
    padding-top: 22px;
  }

  .partners-section {
    padding: 28px 0 36px;
  }

  .partners-title {
    margin-bottom: 20px;
    font-size: 2rem;
  }
}


/* ==========================================
   ДОСТУПНОСТЬ
   ========================================== */

/* Академический стиль главной */
.academic-home {
  background-color: var(--academic-ivory, #f3ebd9);
  color: var(--academic-green, #103d33);

  font-family: 'PT Serif', serif;
}

.academic-home :deep(h1),
.academic-home :deep(h2),
.academic-home :deep(h3) {
  font-family: 'PT Serif', serif;
  font-variant-numeric: lining-nums;
  letter-spacing: -0.02em;
}

/* Заголовки поверх тёмного фона */
.academic-home :deep(.hero-block h1),
.academic-home :deep(.hero-block h2),
.academic-home :deep(.hero-block h3) {
  color: var(--academic-ivory, #f3ebd9);
}

/* Заголовки разделов */
.academic-home :deep(.carousel-title),
.academic-home :deep(.services-title) {
  color: var(--academic-ivory, #f3ebd9);
}

/* Единая типографика названий продукции и услуг.
   Правила внутри каруселей переопределяются здесь, но размеры карточек не меняются. */
.academic-home :deep(.slide-title),
.academic-home :deep(.service-name) {
  color: var(--academic-ivory, #f3ebd9);
  font-family: 'PT Serif', serif;
  font-size: 1.125rem; /* 18px */
  font-weight: 600;
  font-style: normal;
  font-variant-numeric: lining-nums;
  line-height: 1.45;
  letter-spacing: -0.01em;
  text-align: center;
  overflow-wrap: break-word;
  text-wrap: balance;
}

/* Нижняя часть карточек услуг */
.academic-home :deep(.service-content) {
  background-color: var(--academic-graphite, #252a2c);
}

/* Тонкие разделительные линии */
.academic-home :deep(.carousel-title),
.academic-home :deep(.services-title) {
  border-color: rgba(244, 242, 235, 0.55);
}

/* На узких экранах длинные названия остаются читаемыми. */
@media (max-width: 640px) {
  .academic-home :deep(.slide-title),
  .academic-home :deep(.service-name) {
    font-size: 1rem; /* 16px */
    line-height: 1.4;
  }
}

</style>
