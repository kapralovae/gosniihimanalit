<template>
  <div class="services-carousel">
    <div 
      class="carousel-container"
      @mouseenter="onMouseEnter"
      @mouseleave="onMouseLeave"
    >
      <!-- Контейнер для скролла -->
      <div class="carousel-scroll" ref="scrollContainer" @scroll="onScroll">
        <NuxtLink 
          v-for="service in services" 
          :key="service.path"
          :to="service.path"
          class="service-card"
        >
          <div class="service-image-wrapper">
            <img 
              v-if="service.image" 
              :src="service.image" 
              :alt="service.title" 
              class="service-image"
            />
            <div v-else class="service-placeholder">🛠</div>
          </div>
          
          <div class="service-content">
            <h3 class="service-name">{{ service.title }}</h3>
          </div>
        </NuxtLink>
      </div>
    </div>
    
    <button type="button" class="carousel-arrow left" @click="handlePrev" @mouseenter="onMouseEnter" @mouseleave="onMouseLeave" aria-label="Предыдущий">
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
        <path d="M15 18L9 12L15 6" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
      </svg>
    </button>
    <button type="button" class="carousel-arrow right" @click="handleNext" @mouseenter="onMouseEnter" @mouseleave="onMouseLeave" aria-label="Следующий">
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
        <path d="M9 6L15 12L9 18" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
      </svg>
    </button>
    <!-- Точки навигации -->
    <div class="carousel-dots">
      <button 
        v-for="i in totalPages" 
        :key="i"
        :class="['dot', { active: (i - 1) === currentIndex }]"
        @click="scrollToSlide(i - 1)"
        :aria-label="`Позиция ${i}`"
      />
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onBeforeUnmount } from 'vue'

const props = defineProps({
  services: { type: Array, required: true },
  interval: { type: Number, default: 5000 }
})

const currentIndex = ref(0)
let timer = null
let scrollEndTimer = null
const isPaused = ref(false)
const scrollContainer = ref(null)
const windowWidth = ref(1200) // Отслеживаем ширину экрана

// Сколько карточек видно на экране
const visibleCount = computed(() => {
  if (windowWidth.value <= 640) return 1
  if (windowWidth.value <= 1024) return 2
  return 3
})

// Сколько всего позиций (сдвигов)
const totalPages = computed(() => {
  return Math.max(1, props.services.length - visibleCount.value + 1)
})

function startTimer() {
  stopTimer()
  if (props.interval > 0 && !isPaused.value) {
    timer = setInterval(nextSlide, props.interval)
  }
}

function stopTimer() {
  if (timer) { clearInterval(timer); timer = null }
}

// Обновление индекса на основе скролла
function updateIndex() {
  if (!scrollContainer.value) return
  const container = scrollContainer.value
  const card = container.querySelector('.service-card')
  if (!card) return
  
  const cardWidth = card.offsetWidth + 20
  const scrollLeft = container.scrollLeft
  const maxScroll = container.scrollWidth - container.clientWidth
  
  let index = Math.round(scrollLeft / cardWidth)
  
  // Если дошли до конца - ставим последнюю точку
  if (scrollLeft >= maxScroll - 5) {
    index = totalPages.value - 1
  }
  
  // Защита от выхода за пределы
  if (index < 0) index = 0
  if (index >= totalPages.value) index = totalPages.value - 1
  
  currentIndex.value = index
}

// Обработчик скролла (с задержкой, чтобы не срабатывал 100 раз)
function onScroll() {
  if (scrollEndTimer) clearTimeout(scrollEndTimer)
  scrollEndTimer = setTimeout(() => {
    updateIndex()
  }, 100)
}

function scrollToSlide(index) {
  if (!scrollContainer.value) return
  const container = scrollContainer.value
  const card = container.querySelector('.service-card')
  if (!card) return
  
  const cardWidth = card.offsetWidth + 20
  container.scrollTo({ left: index * cardWidth, behavior: 'smooth' })
  currentIndex.value = index
}

function nextSlide() {
  if (!scrollContainer.value) return
  const container = scrollContainer.value
  const card = container.querySelector('.service-card')
  if (!card) return
  
  const cardWidth = card.offsetWidth + 20
  const maxScroll = container.scrollWidth - container.clientWidth
  
  if (container.scrollLeft >= maxScroll - 10) {
    container.scrollTo({ left: 0, behavior: 'smooth' })
    currentIndex.value = 0
  } else {
    container.scrollBy({ left: cardWidth, behavior: 'smooth' })
    setTimeout(updateIndex, 300)
  }
}

function prevSlide() {
  if (!scrollContainer.value) return
  const container = scrollContainer.value
  const card = container.querySelector('.service-card')
  if (!card) return
  
  const cardWidth = card.offsetWidth + 20
  
  if (container.scrollLeft <= 10) {
    container.scrollTo({ left: container.scrollWidth, behavior: 'smooth' })
    currentIndex.value = totalPages.value - 1
  } else {
    container.scrollBy({ left: -cardWidth, behavior: 'smooth' })
    setTimeout(updateIndex, 300)
  }
}

function handleNext() { nextSlide(); startTimer() }
function handlePrev() { prevSlide(); startTimer() }

function onMouseEnter() { isPaused.value = true; stopTimer() }
function onMouseLeave() { isPaused.value = false; startTimer() }

function handleResize() {
  windowWidth.value = window.innerWidth
  // При ресайзе сбрасываем на начало, чтобы не улететь за границы
  if (currentIndex.value >= totalPages.value) {
    currentIndex.value = totalPages.value - 1
    scrollToSlide(currentIndex.value)
  }
}

onMounted(() => {
  windowWidth.value = window.innerWidth
  window.addEventListener('resize', handleResize)
  startTimer()
})

onBeforeUnmount(() => {
  stopTimer()
  window.removeEventListener('resize', handleResize)
  if (scrollEndTimer) clearTimeout(scrollEndTimer)
})
</script>


<style scoped>
/* ==========================================
   КАРУСЕЛЬ УСЛУГ
   ========================================== */

.services-carousel {
  position: relative;
  width: 100%;
  max-width: 1320px;
  margin: 0 auto;
  padding-bottom: 16px;
}

.carousel-container {
  overflow: hidden;
  padding: 10px 52px 0;
}

.carousel-scroll {
  display: flex;
  gap: 20px;
  overflow-x: auto;
  scroll-snap-type: x mandatory;
  scrollbar-width: none;
  padding: 12px 0 14px;
}

.carousel-scroll::-webkit-scrollbar {
  display: none;
}


/* ==========================================
   КАРТОЧКИ УСЛУГ
   ========================================== */

.service-card {
  box-sizing: border-box;
  flex: 0 0 calc((100% - 40px) / 3);
  min-width: 0;

  display: flex;
  flex-direction: column;
  overflow: hidden;

  padding: 0;
  scroll-snap-align: start;

  background: #292e30;
  color: #f4f2eb;
  text-decoration: none;

  border: 1px solid rgba(244, 242, 235, 0.55);
  border-radius: 2px;
  cursor: pointer;

  transition:
    transform 0.25s ease,
    background 0.25s ease,
    border-color 0.25s ease,
    box-shadow 0.25s ease;
}

/* Наведение и управление с клавиатуры */
.service-card:hover,
.service-card:focus-visible {
  transform: translateY(-4px);

  background: rgba(255, 255, 255, 0.14);
  border-color: #f3db02;

  /* Рамка внутри карточки — не обрезается */
  outline: 3px solid #f3db02;
  outline-offset: -3px;

  box-shadow: 0 10px 24px rgba(0, 0, 0, 0.3);
}


/* ==========================================
   ИЗОБРАЖЕНИЯ
   ========================================== */

.service-image-wrapper {
  width: 100%;
  height: 225px;
  overflow: hidden;
  background: #45494a;
}

.service-image {
  display: block;
  width: 100%;
  height: 100%;

  object-fit: cover;

  transition: transform 0.35s ease;
}

.service-card:hover .service-image,
.service-card:focus-visible .service-image {
  transform: scale(1.035);
}

.service-placeholder {
  display: flex;
  align-items: center;
  justify-content: center;

  width: 100%;
  height: 100%;

  color: #f4f2eb;
  font-size: 2.5rem;
}


/* ==========================================
   ПОДПИСИ
   ========================================== */

.service-content {
  display: flex;
  align-items: center;
  justify-content: center;
  flex: 1;

  min-height: 58px;
  padding: 10px 12px;

  background: #292e30;
  border-top: 1px solid rgba(244, 242, 235, 0.25);

  transition: background 0.25s ease;
}

.service-card:hover .service-content,
.service-card:focus-visible .service-content {
  background: #424647;
}

.service-name {
  margin: 0;

  color: #f4f2eb;
  font-family: 'PT Serif', Georgia, 'Times New Roman', serif;
  font-size: 1.08rem;
  font-weight: 400;
  line-height: 1.25;
  text-align: center;
}


/* ==========================================
   СТРЕЛКИ НАВИГАЦИИ
   ========================================== */

.carousel-arrow {
  position: absolute;
  top: 42%;
  transform: translateY(-50%);
  z-index: 10;

  display: flex;
  align-items: center;
  justify-content: center;

  width: 38px;
  height: 38px;
  padding: 0;

  background: rgba(25, 30, 31, 0.9);
  color: #f4f2eb;

  border: 1px solid rgba(244, 242, 235, 0.7);
  border-radius: 50%;
  cursor: pointer;

  transition:
    background 0.2s ease,
    border-color 0.2s ease;
}

.carousel-arrow:hover,
.carousel-arrow:focus-visible {
  background: #103d33;
  border-color: #f4f2eb;
}

.carousel-arrow.left {
  left: 3px;
}

.carousel-arrow.right {
  right: 3px;
}


/* ==========================================
   ИНДИКАТОРЫ ПОЛОЖЕНИЯ
   ========================================== */

.carousel-dots {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 9px;
  margin-top: 18px;
}

.dot {
  width: 9px;
  height: 9px;
  padding: 0;

  background: rgba(244, 242, 235, 0.4);
  border: none;
  border-radius: 50%;
  cursor: pointer;

  transition:
    background 0.25s ease,
    transform 0.25s ease;
}

.dot:hover,
.dot:focus-visible {
  background: #d7c8aa;
  transform: scale(1.15);
}

.dot.active {
  background: #f4f2eb;
}


/* ==========================================
   ПЛАНШЕТЫ — до 1024px
   ========================================== */

@media (max-width: 1024px) {
  .carousel-container {
    padding: 10px 44px 0;
  }

  .service-card {
    flex-basis: calc((100% - 20px) / 2);
  }

  .service-image-wrapper {
    height: 180px;
  }
}


/* ==========================================
   ТЕЛЕФОНЫ — до 640px
   ========================================== */

@media (max-width: 640px) {
  .carousel-container {
    padding: 8px 40px 0;
  }

  .service-card {
    flex-basis: 100%;
  }

  .service-image-wrapper {
    height: 180px;
  }

  .service-name {
    font-size: 1rem;
  }

  .carousel-arrow {
    width: 34px;
    height: 34px;
  }

  .carousel-arrow svg {
    width: 20px;
    height: 20px;
  }
}


/* ==========================================
   УМЕНЬШЕННАЯ АНИМАЦИЯ
   ========================================== */

@media (prefers-reduced-motion: reduce) {
  .service-card,
  .service-image,
  .service-content,
  .carousel-arrow,
  .dot {
    transition: none;
  }
}
</style>

