<template>
  <div class="home-page">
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
    image: '/images/services/02_testing.png'
  },
  {
    title: 'Метрология и поверка средств измерений',
    path: '/uslugi/metrologiya-i-poverka',
    image: '/images/services/01_metrology.png'
  },
  {
    title: 'Аналитическая химия',
    path: '/uslugi/analiticheskaya-himiya',
    image: '/images/services/03_analytical_chemistry.png'
  },
  {
    title: 'Разработка приборов и систем',
    path: '/konstruktorskoe-byuro',
    image: '/images/services/04_instrument_development.png'
  },
  {
    title: 'Разработка стандартов',
    path: '/uslugi/standartizaciya',
    image: '/images/services/06_standards.png'
  },
  {
    title: 'Производство',
    path: '/uslugi/proizvodstvo',
    image: '/images/services/05_manufacturing.png'
  },
  {
    title: 'Аренда',
    path: '/uslugi/arenda',
    image: '/images/services/07_premises_rental.png'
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
    image: p.image_url,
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
  background: #fff;
}


.container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 20px;
}


.hero-block {
  position: relative;
  display: flow-root;
  width: 100%;
  height: auto;
  padding: 3rem 0;
  isolation: isolate;
}

/* Только фоновое изображение */
.hero-block::before {
  content: '';
  position: absolute;
  inset: 0;

  /* background-image: url('/images/test224.png'); */
  background-image: url('/images/test229.png');
  background-size: cover;
  background-position: auto center;
  background-repeat: no-repeat;

  opacity: 0.9;

  z-index: -1;
  pointer-events: none;
}


.hero-block > * {
  position: relative;
  z-index: 1;
}

.carousel-section {
  padding: 0 0 3rem 0;
  /* border-bottom: 1px solid #e5e7eb; */
  background: transparent;
}

/* Белый оверлей — приглушает картинку */
.carousel-section::before {
  content: '';
  position: absolute;
  inset: 0;
  /* background: rgba(255, 255, 255, 0.2); */
  z-index: 0;
  pointer-events: none;
}

/* Контент поверх фона */
.carousel-section > * {
  position: relative;
  z-index: 1;
}

.carousel-title {
  text-align: center;
  font-size: 2rem;
  font-weight: 700;
  color: #fff;
  /* color: #005700; */
  margin-bottom: 2rem;
  position: relative;
  text-decoration: dashed;
  /* border: 1px solid #000 */
}

.carousel-wrapper {
  width: 100%;
}


.services-section {
  padding: 3rem 0 0 0;
  background: transparent;
  border-bottom: none;
}

.services-title {
  text-align: center;
  font-size: 2rem;
  font-weight: 700;
  /* color: #005700; */
  color: #fff;
  margin-bottom: 2rem;
}

.service-item:hover .service-arrow {
  transform: translateX(4px);
  color: #4cc94a;
}

.gallery-section {
  padding: 2rem 0;
}

/* .about-section {
  padding: 4rem 0;
  position: relative;
  color: #fff;
}

.about-section::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 0;
}

.about-section .container {
  position: relative;
  z-index: 1;
}

.about-section .section-title {
  color: #fff;
}

.about-content {
  max-width: 800px;
  margin: 0 auto;
  text-align: center;
}

.about-content p {
  color: rgba(255, 255, 255, 0.9);
  line-height: 1.8;
  margin-bottom: 1rem;
  font-size: 1.05rem;
}

.about-link {
  display: inline-block;
  margin-top: 1rem;
  color: #4cc94a;
  text-decoration: none;
  font-weight: 600;
  transition: color 0.3s;
}

.about-link:hover {
  color: #fff;
  text-decoration: underline;
} */


/* Блок партнеров */
.partners-section {
  padding: 40px 0;
  background: var(--bg-section);
  border-top: 1px solid #e5e7eb;
  border-bottom: 1px solid #e5e7eb;
}

.partners-title {
  text-align: center;
  font-size: 2rem;
  font-weight: 700;
  color: #005700;
  margin-bottom: 2rem;
  position: relative;
}


/* ==========================================
   ПЛАНШЕТЫ — до 1024px
   ========================================== */
@media (max-width: 1024px) {
  .services-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

/* ==========================================
   МОБИЛЬНЫЕ УСТРОЙСТВА — до 768px
   ========================================== */

@media (max-width: 768px) {

  /* Общий фон */
  .hero-block {
    background-image: url('/images/mobile1.png');
    background-size: cover;
    background-position: center top;
    background-repeat: no-repeat;
    background-attachment: scroll;

    display: flow-root;
    width: 100%;
    height: auto;
    min-height: 0;
    padding: 2rem 0;
  }

  /* Продукция */
  .carousel-section {
    padding: 2rem 0 1.5rem;
  }

  .carousel-title {
    font-size: 1.5rem;
    margin-bottom: 1.5rem;
  }

  /* Услуги */
  .services-section {
    padding: 2rem 0;
  }

  .services-title {
    font-size: 1.5rem;
    margin-bottom: 1.5rem;
  }

  .services-grid {
    grid-template-columns: 1fr;
  }

  .services-list {
    grid-template-columns: 1fr;
    gap: 8px;
  }

  .service-item {
    padding: 0.875rem 1.25rem;
  }

  /* Об организации */
  .about-section {
    padding: 3rem 0;
  }

  /* Наши партнёры */
  .partners-title {
    font-size: 1.5rem;
  }
}

</style>