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
.services-carousel {
  position: relative;
  width: 100%;
  max-width: 1200px;
  margin: 0 auto;
  padding-bottom: 20px;
}

.carousel-container {
  overflow: hidden;
  padding: 10px 60px 0 60px;
}

/* Контейнер для скролла с привязкой (snap) */
.carousel-scroll {
  display: flex;
  gap: 20px;
  overflow-x: auto;
  scroll-snap-type: x mandatory; /* Привязка карточек */
  scrollbar-width: none; /* Скрываем скроллбар в Firefox */
  -ms-overflow-style: none; /* Скрываем в IE/Edge */
  padding-bottom: 10px; /* Место для тени */
}

.carousel-scroll::-webkit-scrollbar {
  display: none; /* Скрываем скроллбар в Chrome/Safari */
}

/* ==================== КАРТОЧКА ==================== */
.service-card {
  flex: 0 0 calc((100% - 40px) / 3); /* 3 карточки в ряд */
  scroll-snap-align: start; /* Привязка к началу */
  min-width: 0;
  background: transparent;
  border-radius: 12px;
  text-decoration: none;
  color: inherit;
  display: flex;
  flex-direction: column;
  cursor: pointer;
  transition: background 0.3s ease, box-shadow 0.3s ease;
  padding: 6px;
}

.service-card:hover {
  background: rgba(255, 255, 255, 0.3);
  box-shadow: 0 12px 28px rgba(0, 87, 0, 0.25);
}

/* ==================== КАРТИНКА ==================== */
.service-image-wrapper {
  width: 100%;
  height: 200px;
  background: transparent;
  display: flex;
  align-items: center;
  justify-content: center;
}

.service-image {
  width: 100%;
  height: 100%;
  object-fit: contain;
  border-radius: 8px;
  transition: all 0.3s ease;
}

.service-card:hover .service-image {
  box-shadow: 0 12px 28px rgba(0, 87, 0, 0.25);
  outline: 3px solid #f3db02;
  outline-offset: 2px;
}

.service-placeholder {
  font-size: 3rem;
  color: #9ca3af;
}

/* ==================== ТЕКСТ ==================== */
.service-content {
  padding: 8px 10px;
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
  flex: 1;
  background: #f0f5f0;
  border-radius: 4px;
  margin-top: 8px;
  justify-content: center;
  align-items: center;
}

.service-name {
  font-size: 0.95rem;
  font-weight: 600;
  color: #005700;
  margin: 0;
  line-height: 1.3;
  text-align: center;
}

/* ==================== СТРЕЛКИ ==================== */
.carousel-arrow {
  position: absolute;
  top: 50%;
  transform: translateY(-50%);
  width: 44px;
  height: 44px;
  background: #fff;
  color: #005700;
  border: 2px solid #005700;
  border-radius: 50%;
  cursor: pointer;
  z-index: 10;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.3s;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.carousel-arrow:hover {
  background: #005700;
  color: #fff;
  box-shadow: 0 4px 12px rgba(0, 87, 0, 0.3);
}

.carousel-arrow.left { left: 0; }
.carousel-arrow.right { right: 0; }

/* ==================== ТОЧКИ ==================== */
.carousel-dots {
  display: flex;
  justify-content: center;
  gap: 8px;
  margin-top: 20px;
}

.dot {
  width: 10px;
  height: 10px;
  border-radius: 50%;
  background: #d1d5db;
  border: none;
  cursor: pointer;
  transition: all 0.3s;
  padding: 0;
}

.dot:hover {
  background: #9ca3af;
}

.dot.active {
  background: #005700;
  width: 28px;
  border-radius: 5px;
}

/* ==================== АДАПТИВ ==================== */
@media (max-width: 1024px) {
  .carousel-container { padding: 10px 45px 0 45px; }
  .service-card { flex: 0 0 calc((100% - 20px) / 2); } /* 2 карточки в ряд */
}

@media (max-width: 640px) {
  .carousel-container { padding: 10px 40px 0 40px; }
  .service-card { flex: 0 0 100%; } /* 1 карточка в ряд */
  .service-image-wrapper { height: 160px; }
  .carousel-arrow { width: 36px; height: 36px; }
  .carousel-arrow svg { width: 20px; height: 20px; }
}
</style>