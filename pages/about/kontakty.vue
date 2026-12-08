<template>
  <div class="contacts-page">
    <div class="container">
      <!-- Хлебные крошки -->
      <nav class="breadcrumb">
        <NuxtLink to="/">Главная</NuxtLink>
        <span class="separator">/</span>
        <NuxtLink to="/about/kontakty">Об организации</NuxtLink>
        <span class="separator">/</span>
        <span class="current">Контакты</span>
      </nav>

      <h1 class="page-title">Контакты</h1>

      <div class="contacts-content">
        <div class="contacts-grid">
          <!-- Левая колонка -->
          <div class="contacts-left">
            <h2 class="section-subtitle">Контактная информация</h2>

            <div class="info-card">
              <div v-if="contacts?.show_address != 0">
                <div class="contact-item">
                  <span class="contact-icon"><SiteIcon name="map-pin" :size="24" /></span>
                  <div>
                    <h4>{{ contacts?.address_label || 'Адрес' }}</h4>
                    <p v-html="formatAddress(contacts?.address)"></p>
                  </div>
                </div>
                <div class="divider"></div>
              </div>

              <div class="contact-item">
                <span class="contact-icon"><SiteIcon name="phone" :size="24" /></span>
                <div>
                  <h4>{{ contacts?.commercial_label || 'Коммерческий отдел' }}</h4>
                  <p v-if="contacts?.commercial_phone">
                    <a :href="'tel:' + contacts.commercial_phone.replace(/[^0-9+]/g, '')">{{ contacts.commercial_phone }}</a>
                  </p>
                  <p v-if="contacts?.commercial_email">
                    <a :href="'mailto:' + contacts.commercial_email">{{ contacts.commercial_email }}</a>
                  </p>
                </div>
              </div>

              <div class="divider"></div>

              <div class="contact-item">
                <span class="contact-icon"><SiteIcon name="phone" :size="24" /></span>
                <div>
                  <h4>{{ contacts?.secretary_label || 'Секретарь' }}</h4>
                  <p v-if="contacts?.secretary_phone">
                    <a :href="'tel:' + contacts.secretary_phone.replace(/[^0-9+]/g, '')">{{ contacts.secretary_phone }}</a>
                  </p>
                  <p v-if="contacts?.secretary_email">
                    <a :href="'mailto:' + contacts.secretary_email">{{ contacts.secretary_email }}</a>
                  </p>
                </div>
              </div>

              <div class="divider"></div>

              <div class="contact-item">
                <span class="contact-icon"><SiteIcon name="clock" :size="24" /></span>
                <div>
                  <h4>Режим работы</h4>
                  <p>Пн-Пт: 8:15 - 17:00</p>
                  <p>Сб-Вс: выходной</p>
                </div>
              </div>
            </div>
          </div>

          <!-- Правая колонка -->
          <div class="contacts-right">
            <h2 class="section-subtitle">Форма обратной связи</h2>
            <div class="info-card">
              <form class="feedback-form" @submit.prevent="submitFeedback">
                <div class="form-group">
                  <label class="form-label">Ваше имя</label>
                  <input v-model="feedbackForm.name" type="text" class="form-input" placeholder="Введите ваше имя" />
                </div>

                <div class="form-group">
                  <label class="form-label">Email</label>
                  <input v-model="feedbackForm.email" type="email" class="form-input" placeholder="email@example.com" />
                </div>

                <div class="form-group">
                  <label class="form-label">Телефон</label>
                  <input v-model="feedbackForm.phone" type="tel" class="form-input" placeholder="+7 (___) ___-__-__" />
                </div>

                <div class="form-group">
                  <label class="form-label">Тема</label>
                  <select v-model="feedbackForm.subject" class="form-select">
                    <option value="" disabled>Выберите тему</option>
                    <option value="general">Общий вопрос</option>
                    <option value="products">Продукция</option>
                    <option value="services">Услуги</option>
                    <option value="cooperation">Сотрудничество</option>
                    <option value="other">Другое</option>
                  </select>
                </div>

                <div class="form-group">
                  <label class="form-label">Сообщение</label>
                  <textarea v-model="feedbackForm.message" class="form-textarea" rows="6" placeholder="Введите ваше сообщение"></textarea>
                </div>

                <div class="form-group consent-group">
                  <label class="consent-label">
                    <input
                      type="checkbox"
                      v-model="feedbackForm.consent"
                      class="consent-checkbox"
                    />
                    <span>
                      Я выражаю согласие на
                      <NuxtLink to="/about/soglasie" target="_blank" class="consent-link">
                        передачу и обработку персональных данных
                      </NuxtLink>
                      в соответствии с
                      <NuxtLink to="/about/politika" target="_blank" class="consent-link">
                        политикой конфиденциальности
                      </NuxtLink> *
                    </span>
                  </label>
                </div>

                <div class="form-actions">
                  <button
                    type="submit"
                    class="btn-primary"
                    :disabled="!feedbackForm.consent"
                  >
                    Отправить сообщение
                  </button>
                  <button type="button" class="btn-secondary" @click="resetForm">Очистить</button>
                </div>
              </form>
            </div>

            <template v-if="contacts?.show_address != 0">
              <h2 class="section-subtitle">Схема проезда</h2>
              <div class="info-card">
                <div class="map-placeholder">
                  <span class="map-icon"><SiteIcon name="map" :size="74" /></span>
                  <p>Карта проезда</p>
                  <button type="button" class="map-btn" @click="openMap">
                    Открыть в Яндекс.Картах
                  </button>
                </div>
              </div>
            </template>
          </div>
        </div>
      </div>

      <!-- Блок: Политика в области качества + Сертификаты (внизу страницы) -->
      <div class="quality-section">
        <h2 class="section-title">Документы</h2>

        <div class="docs-grid">
          <!-- 1. Политика качества -->
          <!-- <div class="doc-card">
            <div class="doc-icon">📄</div>
            <h3>Политика в области качества</h3>
            <p>Основные принципы и обязательства предприятия в области качества.</p>
            <button @click="showPolicy = true" class="download-btn">
              <SiteIcon name="search" :size="17" /> Посмотреть политику
            </button>
          </div> -->

          <!-- 2. Сертификат ИСО 9001 -->
          <div class="doc-card">
            <div class="doc-icon"><SiteIcon name="file-text" :size="40" /></div>
            <h3>Сертификат ГОСТ Р ИСО 9001-2015</h3>
            <p>Система менеджмента качества. Орган по сертификации «Техцентр-Регистр».</p>
            <button @click="openCert('iso')" class="download-btn">
              <SiteIcon name="search" :size="17" /> Посмотреть сертификат
            </button>
          </div>

          <!-- 3. Сертификат ГОСТ РВ 0015-002-2020 -->
          <!-- <div class="doc-card">
            <div class="doc-icon">🎖️</div>
            <h3>Сертификат ГОСТ РВ 0015-002-2020</h3>
            <p>Система менеджмента качества. Орган по сертификации «Сыйфат».</p>
            <button @click="openCert('rv')" class="download-btn">
              <SiteIcon name="search" :size="17" /> Посмотреть сертификат
            </button>
          </div> -->
        </div>
      </div>

      <!-- МОДАЛКА ПОЛИТИКИ -->
      <div v-if="showPolicy" class="modal-overlay" @click.self="showPolicy = false">
        <div class="modal-box">
          <button class="modal-close" @click="showPolicy = false" aria-label="Закрыть"><SiteIcon name="close" :size="20" /></button>
          <div class="modal-scroll">
            <img src="/images/docs/policy-page-1.jpg" alt="Политика — стр 1" class="modal-img" />
            <img src="/images/docs/policy-page-2.jpg" alt="Политика — стр 2" class="modal-img" />
          </div>
        </div>
      </div>

      <!-- МОДАЛКА СЕРТИФИКАТА -->
      <div v-if="showCert" class="modal-overlay" @click.self="showCert = false">
        <div class="modal-box">
          <button class="modal-close" @click="showCert = false" aria-label="Закрыть"><SiteIcon name="close" :size="20" /></button>
          <div class="modal-scroll">
            <img 
              :src="activeCert === 'iso' ? '/images/certificates/sertificat-RU.31575.04.jpg' : '/images/certificates/sertificat-opk.ru.130020.jpg'" 
              :alt="activeCert === 'iso' ? 'Сертификат ИСО 9001' : 'Сертификат ГОСТ РВ'"
              class="modal-img" 
            />
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, watch, onUnmounted } from 'vue'
import { useYandexMetrika } from '#imports'

const { data: contacts } = await useFetch('/api/contacts')
const { reachGoal } = useYandexMetrika()

const feedbackForm = ref({
  name: '',
  email: '',
  phone: '',
  subject: '',
  message: '',
  consent: false
})

const showCert = ref(false)
const showPolicy = ref(false)
const activeCert = ref('iso')

// Функция для управления скроллом body
function toggleBodyScroll(lock) {
  if (import.meta.client) {
    document.body.style.overflow = lock ? 'hidden' : ''
  }
}

// Следим за открытием/закрытием модалок
watch([showCert, showPolicy], ([cert, policy]) => {
  toggleBodyScroll(cert || policy)
})

// Снимаем блокировку при уходе со страницы
onUnmounted(() => {
  toggleBodyScroll(false)
})

function openCert(type) {
  activeCert.value = type
  showCert.value = true
}

function formatAddress(address) {
  if (!address) {
    return '190020, Санкт-Петербург,<br>ул. Бумажная, 17'
  }
  const parts = address.split(',').map(s => s.trim())
  if (parts.length >= 3) {
    return parts[0] + ', ' + parts[1] + ',<br>' + parts.slice(2).join(', ')
  }
  if (parts.length === 2) {
    return parts[0] + ',<br>' + parts[1]
  }
  return address
}

async function submitFeedback() {
  if (!feedbackForm.value.consent) {
    alert('Необходимо согласие на обработку персональных данных')
    return
  }

  try {
    const response = await $fetch('/api/feedback', {
      method: 'POST',
      body: feedbackForm.value
    })

    if (response.success) {
      reachGoal('FORM_SUBMIT')
      alert('✅ Сообщение отправлено!')
      resetForm()
    } else {
      alert('❌ Ошибка: ' + response.error)
    }
  } catch (error) {
    alert('❌ Ошибка: ' + error.message)
  }
}

function resetForm() {
  feedbackForm.value = {
    name: '',
    email: '',
    phone: '',
    subject: '',
    message: '',
    consent: false
  }
}

function openMap() {
  window.open('https://yandex.ru/maps/', '_blank')
}

useHead({
  title: 'Контакты - ГосНИИХиманалит',
  meta: [
    {
      name: 'description',
      content: 'Контакты ГосНИИХиманалит: адрес, телефон, email, реквизиты'
    }
  ]
})
</script>

<style scoped>
/* ==================== БАЗА ==================== */
.contacts-page {
  min-height: 100vh;
  padding: 2rem 0;
  position: relative;
  background-image: url('/images/gosniihim.jpg');
  background-size: cover;
  background-position: center;
  background-repeat: no-repeat;
  color: #fff;
}

.contacts-page::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(16, 61, 51, 0.25);
  z-index: 0;
}

.contacts-page .container {
  position: relative;
  z-index: 1;
}

.container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 20px;
}

/* ==================== ХЛЕБНЫЕ КРОШКИ ==================== */
.breadcrumb {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 2rem;
  font-size: 14px;
  flex-wrap: wrap;
}

.breadcrumb a {
  color: #fff;
  text-decoration: none;
}

.breadcrumb a:hover {
  text-decoration: underline;
}

.separator {
  color: rgba(255, 255, 255, 0.6);
}

.current {
  color: rgba(255, 255, 255, 0.8);
}

/* ==================== ЗАГОЛОВКИ ==================== */
.page-title {
  font-size: 2.5rem;
  font-weight: 700;
  color: #fff;
  margin-bottom: 2rem;
  text-align: center;
}

.section-subtitle {
  font-size: 1.5rem;
  font-weight: 600;
  color: #fff;
  margin: 2rem 0 1rem;
}

.section-subtitle:first-child {
  margin-top: 0;
}

.contacts-page .section-title {
  color: #fff;
  font-size: 1.75rem;
  font-weight: 700;
  text-align: center;
  margin-bottom: 1.5rem;
}

/* ==================== СЕТКА КОНТАКТОВ ==================== */
.contacts-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 40px;
}

/* ==================== КАРТОЧКИ (info-card) ==================== */
.info-card {
  background: #fff;
  border: 1px solid #e5e7eb;
  border-left: 4px solid #103d33;
  border-radius: 8px;
  padding: 1.5rem;
  margin-bottom: 2rem;
}

.contact-item {
  display: flex;
  gap: 1rem;
  align-items: flex-start;
}

.contact-icon {
  font-size: 1.5rem;
}

.contact-item h4 {
  color: #333;
  margin-bottom: 0.5rem;
}

.contact-item p {
  color: #6b7280;
  margin-bottom: 0.25rem;
}

.contact-item a {
  color: #103d33;
  text-decoration: none;
}

.contact-item a:hover {
  text-decoration: underline;
}

.divider {
  border-top: 1px solid #e5e7eb;
  margin: 1rem 0;
}

/* ==================== РЕКВИЗИТЫ (закомментированы в шаблоне, но стили пусть будут) ==================== */
.requisites-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.requisite-item {
  display: flex;
  gap: 8px;
  font-size: 14px;
}

.requisite-label {
  font-weight: 600;
  color: #333;
  min-width: 200px;
}

/* ==================== ФОРМА ==================== */
.form-group {
  margin-bottom: 1rem;
}

.form-label {
  display: block;
  margin-bottom: 0.5rem;
  font-weight: 500;
  color: #333;
}

.form-input,
.form-select,
.form-textarea {
  width: 100%;
  padding: 10px 12px;
  border: 1px solid #e5e7eb;
  border-radius: 6px;
  font-size: 14px;
  font-family: inherit;
  color: #333;
  background: #fff;
}

.form-input:focus,
.form-select:focus,
.form-textarea:focus {
  outline: none;
  border-color: #103d33;
}

.form-textarea {
  resize: vertical;
}

.form-actions {
  display: flex;
  gap: 10px;
}

.btn-primary {
  padding: 10px 24px;
  background: #103d33;
  color: #fff;
  border: none;
  border-radius: 6px;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: background 0.3s;
}

.btn-primary:hover {
  background: #0b2f27;
}

.btn-primary:disabled {
  background: #9ca3af;
  cursor: not-allowed;
  opacity: 0.6;
}

.btn-secondary {
  padding: 10px 24px;
  background: #fff;
  color: #333;
  border: 1px solid #e5e7eb;
  border-radius: 6px;
  font-size: 14px;
  cursor: pointer;
}

.btn-secondary:hover {
  border-color: #103d33;
  color: #103d33;
}

/* ==================== СОГЛАСИЕ ==================== */
.consent-group {
  margin-top: 1rem;
}

.consent-label {
  display: flex;
  align-items: flex-start;
  gap: 10px;
  cursor: pointer;
  font-size: 13px;
  line-height: 1.5;
  color: #4b5563;
}

.consent-checkbox {
  margin-top: 3px;
  width: 16px;
  height: 16px;
  accent-color: #103d33;
  flex-shrink: 0;
  cursor: pointer;
}

.consent-link {
  color: #103d33;
  text-decoration: underline;
  transition: color 0.3s;
}

.consent-link:hover {
  color: #0b2f27;
}

/* ==================== КАРТА ==================== */
.map-placeholder {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 300px;
  background: #f0f5f0;
  border-radius: 8px;
  padding: 2rem;
  text-align: center;
}

.map-icon {
  font-size: 80px;
  margin-bottom: 1rem;
  color: var(--academic-green, #103d33);
}

.map-btn {
  margin-top: 1rem;
  padding: 10px 20px;
  background: transparent;
  color: #103d33;
  border: 2px solid #103d33;
  border-radius: 6px;
  font-size: 14px;
  cursor: pointer;
  transition: all 0.3s;
}

.map-btn:hover {
  background: #103d33;
  color: #fff;
}

/* ==================== БЛОК ПОЛИТИКИ / СЕРТИФИКАТОВ (ВНИЗУ) ==================== */
.quality-section {
  margin-top: 3rem;
  padding-top: 2rem;
  border-top: 1px solid rgba(255, 255, 255, 0.3);
}

.docs-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr); /* 3 колонки на десктопе */
  gap: 20px;
  margin-top: 20px;
}

.doc-card {
  background: #fff;
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  padding: 1.5rem;
  text-align: center;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10px;
  transition: all 0.3s ease;
}

.doc-card:hover {
  border-color: #103d33;
  box-shadow: 0 8px 24px rgba(16, 61, 51, 0.1);
}

.doc-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 40px;
  color: #103d33;
}

.doc-card h3 {
  font-size: 1.1rem;
  color: #103d33;
  margin: 0;
}

.doc-card p {
  font-size: 0.9rem;
  color: #6b7280;
  flex: 1;
  margin: 0;
}

.download-btn {
  display: inline-block;
  margin-top: 10px;
  padding: 10px 20px;
  background: #103d33;
  color: #fff;
  border: none;
  border-radius: 6px;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: background 0.3s;
}

.download-btn:hover {
  background: #0b2f27;
}

/* ==================== МОДАЛКИ ==================== */
.modal-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.8);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 3000;
  padding: 20px;
}

.modal-box {
  position: relative;
  background: #fff;
  border-radius: 8px;
  width: 100%;
  max-width: 600px; /* Сделали окно меньше (было 900px) */
  max-height: 85vh; /* Ограничили высоту */
  box-shadow: 0 10px 30px rgba(0,0,0,0.5);
  /* overflow: hidden убрали, чтобы крестик не обрезался */
}

.modal-close {
  position: absolute;
  top: -16px;  /* Вынесли чуть выше окна */
  right: -16px; /* Вынесли чуть правее окна */
  width: 40px;
  height: 40px;
  background: #fff;
  border: 1px solid #e5e7eb;
  border-radius: 50%;
  font-size: 18px;
  font-weight: bold;
  color: #333;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 4px 12px rgba(0,0,0,0.2);
  z-index: 10;
  transition: background 0.2s;
}
.modal-close:hover {
  background: #f0f0f0;
}

.modal-scroll {
  padding: 20px;
  overflow-y: auto;
  max-height: 85vh; /* Скролл внутри окна */
  display: flex;
  flex-direction: column;
  gap: 20px;
  border-radius: 8px; /* Возвращаем скругление, раз убрали overflow: hidden у родителя */
}

.modal-img {
  width: 100%;
  height: auto;
  display: block;
  border: 1px solid #e5e7eb;
  border-radius: 4px;
}

/* ==================== ВКЛАДКИ СЕРТИФИКАТОВ ==================== */
.cert-tabs {
  display: flex;
  gap: 10px;
  margin-bottom: 20px;
  justify-content: center;
  flex-wrap: wrap;
}

.cert-tab {
  padding: 10px 20px;
  background: #f0f5f0;
  color: #103d33;
  border: 1px solid #103d33;
  border-radius: 6px;
  cursor: pointer;
  font-size: 14px;
  font-weight: 500;
  transition: all 0.3s;
}

.cert-tab:hover {
  background: #d9e8d9;
}

.cert-tab.active {
  background: #103d33;
  color: #fff;
}

/* ==================== МЕДИАЗАПРОСЫ (В КОНЦЕ) ==================== */
@media (max-width: 1024px) {
  .contacts-grid {
    gap: 30px;
  }

  .docs-grid {
    gap: 16px;
  }
}

@media (max-width: 768px) {
  .contacts-page {
    padding: 1.5rem 0;
  }

  .page-title {
    font-size: 2rem;
    margin-bottom: 1.5rem;
  }

  .section-subtitle {
    font-size: 1.25rem;
    margin: 1.5rem 0 0.75rem;
  }

  .contacts-page .section-title {
    font-size: 1.4rem;
  }

  .contacts-grid {
    grid-template-columns: 1fr;
    gap: 20px;
  }

  .contact-item {
    flex-direction: column;
    gap: 0.5rem;
  }

  .requisite-item {
    flex-direction: column;
    gap: 4px;
  }

  .requisite-label {
    min-width: auto;
  }

  .docs-grid {
    grid-template-columns: 1fr;
  }

  .modal-overlay {
    padding: 10px;
  }

  .modal-box {
    max-height: 90vh;
  }

  .modal-close {
    top: -10px; /* Чуть ближе к углу на мобильных */
    right: -10px;
    width: 36px;
    height: 36px;
    font-size: 16px;
  }

  .modal-close-external {
    top: 10px;
    right: 10px;
    width: 36px;
    height: 36px;
    font-size: 18px;
  }

  .modal-scroll {
    max-height: 90vh;
    padding: 10px;
  }

  .form-actions {
    flex-direction: column;
  }

  .btn-primary,
  .btn-secondary {
    width: 100%;
    text-align: center;
  }
}

@media (max-width: 480px) {
  .page-title {
    font-size: 1.6rem;
  }

  .info-card {
    padding: 1rem;
  }

  .doc-card {
    padding: 1rem;
  }

  .doc-icon {
    font-size: 2rem;
  }

  .map-placeholder {
    height: 220px;
    padding: 1rem;
  }

  .map-icon {
    font-size: 60px;
  }
}
</style>