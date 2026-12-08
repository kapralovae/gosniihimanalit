
<template>
  <div
    class="simple-carousel"
    @mouseenter="onMouseEnter"
    @mouseleave="onMouseLeave"
  >
    <div class="carousel-container">
      <div
        ref="scrollContainer"
        class="carousel-scroll"
        @scroll.passive="onScroll"
      >
        <template
          v-for="(slide, index) in slides"
          :key="slide.id ?? slide.link ?? index"
        >
          <NuxtLink
            v-if="slide.link"
            :to="slide.link"
            class="slide-item"
          >
            <img
              :src="slide.image"
              :alt="slide.title || 'Слайд'"
              class="carousel-image"
              :loading="index < 3 ? 'eager' : 'lazy'"
              decoding="async"
              @error="restoreOriginalImage($event, slide.originalImage || slide.image)"
            />
            <div v-if="slide.title" class="slide-title">
              {{ slide.title }}
            </div>
          </NuxtLink>

          <div v-else class="slide-item">
            <img
              :src="slide.image"
              :alt="slide.title || 'Слайд'"
              class="carousel-image"
              :loading="index < 3 ? 'eager' : 'lazy'"
              decoding="async"
              @error="restoreOriginalImage($event, slide.originalImage || slide.image)"
            />
            <div v-if="slide.title" class="slide-title">
              {{ slide.title }}
            </div>
          </div>
        </template>
      </div>
    </div>

    <!-- Стрелки -->
    <button
      type="button"
      class="carousel-arrow left"
      :disabled="totalPages <= 1"
      aria-label="Предыдущий слайд"
      @click="handlePrev"
    >
      <SiteIcon name="chevron-left" :size="24" />
    </button>

    <button
      type="button"
      class="carousel-arrow right"
      :disabled="totalPages <= 1"
      aria-label="Следующий слайд"
      @click="handleNext"
    >
      <SiteIcon name="chevron-right" :size="24" />
    </button>

    <!-- Точки положения -->
    <div v-if="slides.length" class="carousel-dots">
      <button
        v-for="i in totalPages"
        :key="i"
        type="button"
        :class="['dot', { active: currentIndex === i - 1 }]"
        :aria-label="`Позиция ${i}`"
        :aria-current="currentIndex === i - 1 ? 'true' : undefined"
        @click="scrollToSlide(i - 1)"
      />
    </div>
  </div>
</template>

<script setup>
import { restoreOriginalImage } from '~/utils/productImage.js'
import {
  ref,
  computed,
  watch,
  nextTick,
  onMounted,
  onBeforeUnmount
} from 'vue'

const props = defineProps({
  slides: {
    type: Array,
    required: true
  },
  interval: {
    type: Number,
    default: 5000
  }
})

const scrollContainer = ref(null)
const currentIndex = ref(0)
const windowWidth = ref(1200)
const isPaused = ref(false)

let timer = null
let scrollEndTimer = null
let mounted = false
let startupTimer = null
let autoPlayReady = false

// Такое же количество карточек, как у услуг
const visibleCount = computed(() => {
  if (windowWidth.value <= 640) return 1
  if (windowWidth.value <= 1024) return 2
  return 3
})

// Количество положений карусели
const totalPages = computed(() => {
  return Math.max(
    1,
    props.slides.length - visibleCount.value + 1
  )
})

// Плавный переход к выбранной карточке
function scrollToSlide(index, behavior = 'smooth') {
  const container = scrollContainer.value
  if (!container) return

  const cards = container.querySelectorAll('.slide-item')
  if (!cards.length) return

  const safeIndex = Math.max(
    0,
    Math.min(index, totalPages.value - 1)
  )

  const first = cards[0]
  const target = cards[safeIndex]

  if (!target) return

  container.scrollTo({
    left: target.offsetLeft - first.offsetLeft,
    behavior
  })

  currentIndex.value = safeIndex
}

// Определение положения после прокрутки
function updateIndex() {
  const container = scrollContainer.value
  if (!container) return

  const cards = container.querySelectorAll('.slide-item')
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

  scrollEndTimer = setTimeout(() => {
    updateIndex()
  }, 100)
}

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

// Автоматическое перелистывание
function startTimer() {
  stopTimer()

  if (
    autoPlayReady &&
    props.interval > 0 &&
    totalPages.value > 1 &&
    !isPaused.value
  ) {
    timer = setInterval(nextSlide, props.interval)
  }
}

function stopTimer() {
  if (timer !== null) {
    clearInterval(timer)
    timer = null
  }
}

function handleNext() {
  nextSlide()
  startTimer()
}

function handlePrev() {
  prevSlide()
  startTimer()
}

function onMouseEnter() {
  isPaused.value = true
  stopTimer()
}

function onMouseLeave() {
  isPaused.value = false
  startTimer()
}

function handleResize() {
  windowWidth.value = window.innerWidth
  currentIndex.value = 0

  nextTick(() => {
    scrollToSlide(0, 'auto')
    startTimer()
  })
}

// Если данные каталога изменились
watch(() => props.slides.length, () => {
  if (!mounted) return

  nextTick(() => {
    currentIndex.value = 0
    scrollToSlide(0, 'auto')
    startTimer()
  })
})

onMounted(() => {
  mounted = true
  windowWidth.value = window.innerWidth

  window.addEventListener('resize', handleResize)

  const enableAutoPlay = () => {
    if (!mounted || autoPlayReady) return

    startupTimer = setTimeout(() => {
      if (!mounted) return
      autoPlayReady = true
      startTimer()
    }, 3000)
  }

  if (document.readyState === 'complete') {
    enableAutoPlay()
  } else {
    window.addEventListener('load', enableAutoPlay, { once: true })
  }
})

onBeforeUnmount(() => {
  mounted = false
  stopTimer()

  if (startupTimer !== null) clearTimeout(startupTimer)
  if (scrollEndTimer) clearTimeout(scrollEndTimer)

  window.removeEventListener('resize', handleResize)
})
</script>

<style scoped>
.simple-carousel {
  position: relative;
  width: 100%;
  max-width: 1320px;
  margin: 0 auto;
}

.carousel-container {
  overflow: hidden;
  padding: 10px 60px 0;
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

/* Карточка продукции */
.slide-item {
  box-sizing: border-box;
  flex: 0 0 calc((100% - 40px) / 3);
  min-width: 0;
  height: 410px;

  display: flex;
  flex-direction: column;
  align-items: center;

  padding: 10px 8px;
  scroll-snap-align: start;

  background: transparent;
  color: #f4f2eb;
  text-decoration: none;

  border: 1px solid transparent;
  border-radius: 2px;
  cursor: pointer;

  transition:
    transform 0.25s ease,
    background 0.25s ease,
    box-shadow 0.25s ease;
}

/* Одинаковое выделение с услугами */
.slide-item:hover,
.slide-item:focus-visible {
  transform: translateY(-4px);
  background: rgba(255, 255, 255, 0.14);

  outline: 3px solid #f3db02;
  outline-offset: -3px;

  box-shadow: 0 10px 24px rgba(0, 0, 0, 0.3);
}

.carousel-image {
  display: block;
  width: 100%;
  height: 0;
  flex: 1;
  min-height: 0;
  object-fit: contain;

  transition: transform 0.35s ease;
}

.slide-item:hover .carousel-image,
.slide-item:focus-visible .carousel-image {
  transform: scale(1.035);
}

/* Подпись */
.slide-title {
  box-sizing: border-box;
  flex-shrink: 0;
  min-height: 80px;
  width: 100%;

  display: flex;
  align-items: center;
  justify-content: center;

  padding: 8px 6px;
  margin: 0;

  color: #f3ebd9;
  background: transparent;

  font-family: 'PT Serif', serif;
  font-size: 1.15rem;
  font-weight: 400;
  font-variant-numeric: lining-nums;
  line-height: 1.45;
  letter-spacing: 0;
  text-align: center;
}

/* Стрелки */
.carousel-arrow {
  position: absolute;
  top: 44%;
  transform: translateY(-50%);
  z-index: 10;

  display: flex;
  align-items: center;
  justify-content: center;

  width: 40px;
  height: 40px;
  padding: 0;

  color: #f4f2eb;
  background: rgba(25, 30, 31, 0.85);

  border: 1px solid rgba(244, 242, 235, 0.8);
  border-radius: 50%;
  cursor: pointer;

  transition: background 0.2s ease;
}

.carousel-arrow:hover {
  background: #103d33;
}

.carousel-arrow:disabled {
  opacity: 0.35;
  cursor: default;
}

.carousel-arrow.left {
  left: 12px;
}

.carousel-arrow.right {
  right: 12px;
}

/* Точки — как у услуг */
.carousel-dots {
  display: flex;
  justify-content: center;
  gap: 9px;
  margin-top: 18px;
}

.dot {
  width: 9px;
  height: 9px;
  padding: 0;

  background: rgba(244, 242, 235, 0.4);
  border: 0;
  border-radius: 50%;
  cursor: pointer;

  transition: background 0.25s ease;
}

.dot.active {
  background: #f4f2eb;
}

.dot:hover {
  background: #d7c8aa;
}

/* Планшеты */
@media (max-width: 1024px) {
  .carousel-container {
    padding: 10px 44px 0;
  }

  .slide-item {
    flex-basis: calc((100% - 20px) / 2);
    height: 350px;
  }

  .slide-title {
    font-size: 1.05rem;
    min-height: 74px;
  }
}

/* Телефоны */
@media (max-width: 640px) {
  .carousel-container {
    padding: 8px 40px 0;
  }

  .slide-item {
    flex-basis: 100%;
    height: 315px;
  }

  .slide-title {
    font-size: 1rem;
    min-height: 70px;
  }

  .carousel-arrow {
    width: 34px;
    height: 34px;
  }

  .carousel-arrow.left {
    left: 4px;
  }

  .carousel-arrow.right {
    right: 4px;
  }
}

@media (prefers-reduced-motion: reduce) {
  .slide-item,
  .carousel-image {
    transition: none;
  }

  .carousel-scroll {
    scroll-behavior: auto;
  }
}
</style>
