<template>
  <div v-if="showBanner" class="cookie-banner">
    <div class="cookie-banner-content">
      <p>
        Этот сайт использует файлы cookie и метаданные. Продолжая просматривать его,
        вы соглашаетесь на использование нами файлов cookie и метаданных в соответствии с
        <NuxtLink to="/about/politika" class="cookie-link">Политикой конфиденциальности</NuxtLink>.
      </p>
      <button @click="acceptCookies" class="cookie-btn">Продолжить</button>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'

const showBanner = ref(false)

onMounted(() => {
  const accepted = localStorage.getItem('cookies_accepted')
  if (!accepted) {
    showBanner.value = true
  }
})

function acceptCookies() {
  localStorage.setItem('cookies_accepted', 'true')
  showBanner.value = false
}
</script>

<style scoped>
.cookie-banner {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  background: #fff;
  border-top: 2px solid #005700;
  box-shadow: 0 -4px 20px rgba(0, 0, 0, 0.15);
  z-index: 9999;
  padding: 16px 20px;
}

.cookie-banner-content {
  max-width: 1200px;
  margin: 0 auto;
  display: flex;
  align-items: center;
  gap: 20px;
  flex-wrap: wrap;
  justify-content: space-between;
}

.cookie-banner-content p {
  flex: 1;
  min-width: 250px;
  margin: 0;
  color: #333;
  font-size: 14px;
  line-height: 1.5;
}

.cookie-link {
  color: #005700;
  text-decoration: underline;
}

.cookie-link:hover {
  color: #003d00;
}

.cookie-btn {
  padding: 10px 24px;
  background: #005700;
  color: #fff;
  border: none;
  border-radius: 6px;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  white-space: nowrap;
  transition: background 0.3s;
}

.cookie-btn:hover {
  background: #003d00;
}

@media (max-width: 768px) {
  .cookie-banner-content {
    flex-direction: column;
    align-items: stretch;
  }
  
  .cookie-btn {
    width: 100%;
  }
}
</style>