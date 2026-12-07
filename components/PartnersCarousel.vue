
<template>
  <div
    class="partners-carousel"
    @mouseenter="onMouseEnter"
    @mouseleave="onMouseLeave"
  >
    <div class="carousel-container">
      <div
        ref="scrollContainer"
        class="carousel-scroll"
        :style="{
          '--columns': visibleCount,
          '--gap-space': `${(visibleCount - 1) * 20}px`
        }"
        @scroll.passive="onScroll"
      >
        <div
          v-for="(partner, index) in partners"
          :key="`${partner.name}-${index}`"
          class="partner-item"
        >
          <div class="partner-logo-wrapper">
            <img
              :src="partner.logo"
              :alt="partner.name"
              class="partner-logo"
              loading="lazy"
            />
          </div>

          <span class="partner-name">
            {{ partner.name }}
          </span>
        </div>
      </div>
    </div>

    <!-- Стрелки -->
    <template v-if="totalPages > 1">
      <button
        type="button"
        class="carousel-arrow left"
        aria-label="Предыдущие партнёры"
        @click="handlePrev"
      >
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
          <path
            d="M15 18L9 12L15 6"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
            stroke-linejoin="round"
          />
        </svg>
      </button>

      <button
        type="button"
        class="carousel-arrow right"
        aria-label="Следующие партнёры"
        @click="handleNext"
      >
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
          <path
            d="M9 6L15 12L9 18"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
            stroke-linejoin="round"
          />
        </svg>
      </button>
    </template>

    <!-- Индикаторы положения -->
    <div v-if="totalPages > 1" class="carousel-dots">
      <button
        v-for="i in totalPages"
        :key="i"
        type="button"
        :class="['dot', { active: currentIndex === i - 1 }]"
        :aria-label="`Позиция ${i}`"
        :aria-current="currentIndex === i - 1 ? 'true' : undefined"
        @click="handleDotClick(i - 1)"
      />
    </div>
  </div>
</template>

<script setup>
import {
  ref,
  computed,
  nextTick,
  onMounted,
  onBeforeUnmount
} from 'vue'

const props = defineProps({
  partners: {
    type: Array,
    required: true
  },
  interval: {
    type: Number,
    default: 3000
  },
  visibleCount: {
    type: Number,
    default: 6
  }
})

const scrollContainer = ref(null)
const currentIndex = ref(0)
const windowWidth = ref(1200)
const isPaused = ref(false)

let timer = null
let scrollEndTimer = null

// Количество видимых логотипов
const visibleCount = computed(() => {
  let count = props.visibleCount

  if (windowWidth.value <= 480) {
    count = 2
  } else if (windowWidth.value <= 768) {
    count = 3
  } else if (windowWidth.value <= 1024) {
    count = 4
  }

  return Math.min(
    Math.max(1, count),
    Math.max(1, props.partners.length)
  )
})

// Количество положений карусели
const totalPages = computed(() => {
  return Math.max(
    1,
    props.partners.length - visibleCount.value + 1
  )
})

// Переход к выбранному положению
function scrollToSlide(index, behavior = 'smooth') {
  const container = scrollContainer.value
  if (!container) return

  const cards = container.querySelectorAll('.partner-item')
  if (!cards.length) return

  const safeIndex = Math.max(
    0,
    Math.min(index, totalPages.value - 1)
  )

  const first = cards[0]
  const target = cards[safeIndex]
  if (!target) return

  const reducedMotion = window.matchMedia(
    '(prefers-reduced-motion: reduce)'
  ).matches

  container.scrollTo({
    left: target.offsetLeft - first.offsetLeft,
    behavior: reducedMotion ? 'instant' : behavior
  })

  currentIndex.value = safeIndex
}

// Синхронизация точек при ручной прокрутке
function updateIndex() {
  const container = scrollContainer.value
  if (!container) return

  const cards = container.querySelectorAll('.partner-item')
  if (!cards.length) return

  const step = cards.length > 1
    ? cards[1].offsetLeft - cards[0].offsetLeft
    : cards[0].offsetWidth

  if (step <= 0) return

  const maxScroll = container.scrollWidth - container.clientWidth

  let index = Math.round(container.scrollLeft / step)

  if (container.scrollLeft >= maxScroll - 5) {
    index = totalPages.value - 1
  }

  currentIndex.value = Math.max(
    0,
    Math.min(index, totalPages.value - 1)
  )
}

function onScroll() {
  if (scrollEndTimer) clearTimeout(scrollEndTimer)

  scrollEndTimer = setTimeout(updateIndex, 100)
}

// Навигация
function nextSlide() {
  const next = currentIndex.value >= totalPages.value - 1
    ? 0
    : currentIndex.value + 1

  scrollToSlide(next)
}

function prevSlide() {
  const prev = currentIndex.value <= 0
    ? totalPages.value - 1
    : currentIndex.value - 1

  scrollToSlide(prev)
}

function handleNext() {
  nextSlide()
  startTimer()
}

function handlePrev() {
  prevSlide()
  startTimer()
}

function handleDotClick(index) {
  scrollToSlide(index)
  startTimer()
}

// Автоматическая прокрутка
function stopTimer() {
  if (timer !== null) {
    clearInterval(timer)
    timer = null
  }
}

function startTimer() {
  stopTimer()

  if (
    props.interval > 0 &&
    totalPages.value > 1 &&
    !isPaused.value
  ) {
    timer = setInterval(nextSlide, props.interval)
  }
}

function onMouseEnter() {
  isPaused.value = true
  stopTimer()
}

function onMouseLeave() {
  isPaused.value = false
  startTimer()
}

// Адаптивность
function handleResize() {
  windowWidth.value = window.innerWidth
  currentIndex.value = 0

  nextTick(() => {
    scrollToSlide(0, 'instant')
    startTimer()
  })
}

onMounted(() => {
  windowWidth.value = window.innerWidth
  window.addEventListener('resize', handleResize)
  startTimer()
})

onBeforeUnmount(() => {
  stopTimer()

  if (scrollEndTimer) {
    clearTimeout(scrollEndTimer)
  }

  window.removeEventListener('resize', handleResize)
})
</script>

<style scoped>
/* ==========================================
   КАРУСЕЛЬ ПАРТНЁРОВ
   ========================================== */

.partners-carousel {
  position: relative;
  width: 100%;
  max-width: 1320px;
  margin: 0 auto;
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

  padding: 6px 0 12px;
}

.carousel-scroll::-webkit-scrollbar {
  display: none;
}


/* ==========================================
   ЛОГОТИПЫ
   ========================================== */

.partner-item {
  box-sizing: border-box;
  flex: 0 0 calc(
    (100% - var(--gap-space)) / var(--columns)
  );

  min-width: 0;

  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10px;

  padding: 8px 4px;
  scroll-snap-align: start;

  text-align: center;
}

.partner-logo-wrapper {
  display: flex;
  align-items: center;
  justify-content: center;

  width: 100%;
  height: 96px;

  background: transparent;
}

.partner-logo {
  display: block;

  width: 100%;
  max-width: 170px;
  height: 88px;

  object-fit: contain;
  object-position: center;

  /*
   * Смягчает белый фон, который уже
   * присутствует внутри некоторых файлов.
   */
  mix-blend-mode: multiply;

  transition: transform 0.3s ease;
}

.partner-item:hover .partner-logo {
  transform: scale(1.035);
}


/* ==========================================
   НАЗВАНИЯ ПАРТНЁРОВ
   ========================================== */

.partner-name {
  display: flex;
  align-items: flex-start;
  justify-content: center;

  min-height: 38px;
  width: 100%;

  color: #293c35;
  font-family: 'PT Serif', Georgia, 'Times New Roman', serif;
  font-size: 0.9rem;
  font-weight: 400;
  line-height: 1.3;
  text-align: center;
}


/* ==========================================
   СТРЕЛКИ
   ========================================== */

.carousel-arrow {
  position: absolute;
  top: 43%;
  transform: translateY(-50%);
  z-index: 10;

  display: flex;
  align-items: center;
  justify-content: center;

  width: 38px;
  height: 38px;
  padding: 0;

  background: #303b37;
  color: #f4f2eb;

  border: 1px solid #57675e;
  border-radius: 50%;
  cursor: pointer;

  transition:
    background 0.2s ease,
    border-color 0.2s ease;
}

.carousel-arrow:hover,
.carousel-arrow:focus-visible {
  background: #103d33;
  border-color: #a49470;
}

.carousel-arrow.left {
  left: 3px;
}

.carousel-arrow.right {
  right: 3px;
}


/* ==========================================
   ТОЧКИ ПОЛОЖЕНИЯ
   ========================================== */

.carousel-dots {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 9px;

  margin-top: 12px;
}

.dot {
  width: 9px;
  height: 9px;
  padding: 0;

  background: #b6b9b3;
  border: none;
  border-radius: 50%;
  cursor: pointer;

  transition:
    background 0.2s ease,
    transform 0.2s ease;
}

.dot.active {
  background: #103d33;
}

.dot:hover,
.dot:focus-visible {
  background: #a49470;
  transform: scale(1.15);
}


/* ==========================================
   ПЛАНШЕТЫ
   ========================================== */

@media (max-width: 1024px) {
  .carousel-container {
    padding: 10px 44px 0;
  }

  .partner-logo-wrapper {
    height: 82px;
  }

  .partner-logo {
    height: 75px;
  }
}


/* ==========================================
   ТЕЛЕФОНЫ
   ========================================== */

@media (max-width: 768px) {
  .carousel-container {
    padding: 8px 40px 0;
  }

  .partner-logo-wrapper {
    height: 70px;
  }

  .partner-logo {
    height: 64px;
  }

  .partner-name {
    font-size: 0.8rem;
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

@media (max-width: 480px) {
  .partner-logo-wrapper {
    height: 66px;
  }

  .partner-logo {
    height: 60px;
  }

  .partner-name {
    font-size: 0.75rem;
  }
}


/* ==========================================
   ДОСТУПНОСТЬ
   ========================================== */

@media (prefers-reduced-motion: reduce) {
  .partner-logo,
  .carousel-arrow,
  .dot {
    transition: none;
  }
}
</style>
