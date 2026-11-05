<template>
  <div class="process-carousel">
    <div 
      class="carousel-container"
      @mouseenter="onMouseEnter"
      @mouseleave="onMouseLeave"
    >
      <div class="carousel-scroll" ref="scrollContainer">
        <div 
          v-for="(image, index) in images" 
          :key="index"
          class="process-card"
        >
          <img :src="image" alt="Процесс оказания услуг" class="process-image" />
        </div>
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
  </div>
</template>

<script setup>
import { ref, onMounted, onBeforeUnmount } from 'vue'

const props = defineProps({
  images: { type: Array, required: true }, // массив путей к картинкам
  interval: { type: Number, default: 5000 }
})

let timer = null
const isPaused = ref(false)
const scrollContainer = ref(null)

function startTimer() {
  stopTimer()
  if (props.interval > 0 && !isPaused.value) {
    timer = setInterval(nextSlide, props.interval)
  }
}

function stopTimer() {
  if (timer) { clearInterval(timer); timer = null }
}

function nextSlide() {
  if (!scrollContainer.value) return
  const container = scrollContainer.value
  const card = container.querySelector('.process-card')
  if (!card) return
  
  const cardWidth = card.offsetWidth + 20
  const maxScroll = container.scrollWidth - container.clientWidth
  
  if (container.scrollLeft >= maxScroll - 10) {
    container.scrollTo({ left: 0, behavior: 'smooth' })
  } else {
    container.scrollBy({ left: cardWidth, behavior: 'smooth' })
  }
}

function prevSlide() {
  if (!scrollContainer.value) return
  const container = scrollContainer.value
  const card = container.querySelector('.process-card')
  if (!card) return
  
  const cardWidth = card.offsetWidth + 20
  
  if (container.scrollLeft <= 10) {
    container.scrollTo({ left: container.scrollWidth, behavior: 'smooth' })
  } else {
    container.scrollBy({ left: -cardWidth, behavior: 'smooth' })
  }
}

function handleNext() { nextSlide(); startTimer() }
function handlePrev() { prevSlide(); startTimer() }

function onMouseEnter() { isPaused.value = true; stopTimer() }
function onMouseLeave() { isPaused.value = false; startTimer() }

onMounted(() => {
  startTimer()
})

onBeforeUnmount(() => {
  stopTimer()
})
</script>

<style scoped>
.process-carousel {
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

.carousel-scroll {
  display: flex;
  gap: 20px;
  overflow-x: auto;
  scroll-snap-type: x mandatory;
  scrollbar-width: none;
  -ms-overflow-style: none;
  padding-bottom: 10px;
}

.carousel-scroll::-webkit-scrollbar {
  display: none;
}

/* ==================== КАРТОЧКА С ФОТО ==================== */
.process-card {
  flex: 0 0 calc((100% - 40px) / 3); /* 3 карточки в ряд */
  scroll-snap-align: start;
  min-width: 0;
  border-radius: 12px;
  overflow: hidden;
  background: #f8fafc;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

.process-image {
  width: 100%;
  height: 250px; /* Высота фото, можешь подстроить */
  object-fit: cover; /* Заполняет блок, обрезая лишнее */
  display: block;
  transition: transform 0.3s ease;
}

.process-card:hover .process-image {
  transform: scale(1.05);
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

/* ==================== АДАПТИВ ==================== */
@media (max-width: 1024px) {
  .carousel-container { padding: 10px 45px 0 45px; }
  .process-card { flex: 0 0 calc((100% - 20px) / 2); }
}

@media (max-width: 640px) {
  .carousel-container { padding: 10px 40px 0 40px; }
  .process-card { flex: 0 0 100%; }
  .process-image { height: 200px; }
  .carousel-arrow { width: 36px; height: 36px; }
  .carousel-arrow svg { width: 20px; height: 20px; }
}
</style>