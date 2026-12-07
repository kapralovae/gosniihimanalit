<template>
  <footer class="site-footer">
    <div class="footer-container">
      <div class="footer-grid">
        <section class="footer-column" aria-labelledby="footer-services-title">
          <h2 id="footer-services-title" class="footer-heading">Услуги</h2>
          <nav aria-label="Услуги">
            <ul class="footer-links">
              <li v-for="item in serviceLinks" :key="item.path">
                <NuxtLink :to="item.path">{{ item.title }}</NuxtLink>
              </li>
            </ul>
          </nav>
        </section>

        <section class="footer-column" aria-labelledby="footer-kb-title">
          <h2 id="footer-kb-title" class="footer-heading">Конструкторское бюро</h2>
          <nav aria-label="Конструкторское бюро">
            <ul class="footer-links">
              <li v-for="item in kbLinks" :key="item.path">
                <NuxtLink :to="item.path">{{ item.title }}</NuxtLink>
              </li>
            </ul>
          </nav>
        </section>

        <section class="footer-column" aria-labelledby="footer-contacts-title">
          <h2 id="footer-contacts-title" class="footer-heading">Контакты</h2>

          <div class="footer-contact-block">
            <div class="footer-contact-label">{{ contacts?.commercial_label || 'Коммерческий отдел' }}</div>
            <a class="footer-contact-line" :href="phoneHref(commercialPhone)">
              <svg class="footer-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.12.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.8 12.8 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
              </svg>
              <span>{{ commercialPhone }}</span>
            </a>
            <a class="footer-contact-line" :href="`mailto:${commercialEmail}`">
              <svg class="footer-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <rect x="3" y="5" width="18" height="14" rx="2" />
                <path d="m3 7 9 6 9-6" />
              </svg>
              <span>{{ commercialEmail }}</span>
            </a>
          </div>

          <div class="footer-contact-block">
            <div class="footer-contact-label">{{ contacts?.secretary_label || 'Секретарь' }}</div>
            <a class="footer-contact-line" :href="phoneHref(secretaryPhone)">
              <svg class="footer-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.12.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.8 12.8 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
              </svg>
              <span>{{ secretaryPhone }}</span>
            </a>
            <a class="footer-contact-line" :href="`mailto:${secretaryEmail}`">
              <svg class="footer-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <rect x="3" y="5" width="18" height="14" rx="2" />
                <path d="m3 7 9 6 9-6" />
              </svg>
              <span>{{ secretaryEmail }}</span>
            </a>
          </div>
        </section>
      </div>

      <div class="footer-bottom">
        © {{ year }} АО «Государственный научно-исследовательский химико-аналитический институт». Все права защищены.
      </div>
    </div>
  </footer>
</template>

<script setup>
import { computed } from 'vue'

const { data: contacts } = await useFetch('/api/contacts')
const year = new Date().getFullYear()

const commercialPhone = computed(() => contacts.value?.commercial_phone || '+7 (812) 252-22-45')
const secretaryPhone = computed(() => contacts.value?.secretary_phone || '+7 (812) 786-61-59')
const commercialEmail = computed(() => contacts.value?.commercial_email || 'marketing@himanalit.ru')
const secretaryEmail = computed(() => contacts.value?.secretary_email || 'mail@himanalit.ru')

function phoneHref(phone) {
  return `tel:${String(phone).replace(/[^\d+]/g, '')}`
}

const serviceLinks = [
  { title: 'Испытательная лаборатория', path: '/uslugi/ispytatelnaya-laboratory' },
  { title: 'Метрология и поверка средств измерений', path: '/uslugi/metrologiya-i-poverka' },
  { title: 'Аналитическая химия', path: '/uslugi/analiticheskaya-himiya' },
  { title: 'Конструкторское бюро', path: '/konstruktorskoe-byuro' },
  { title: 'Стандартизация', path: '/uslugi/standartizaciya' },
  { title: 'Производство', path: '/uslugi/proizvodstvo' },
  { title: 'Аренда', path: '/uslugi/arenda' }
]

const kbLinks = [
  { title: 'Центр разработки технических средств химического контроля', path: '/konstruktorskoe-byuro/centr-razrabotki-crtshk' },
  { title: 'Полезное для инженера', path: '/konstruktorskoe-byuro/spravochnik-inzhenera' },
  { title: 'Электронная библиотека', path: '/konstruktorskoe-byuro/biblioteka' },
  { title: 'Библиотека 3D моделей', path: '/konstruktorskoe-byuro/biblioteka-3d' }
]
</script>

<style scoped>
.site-footer {
  background: var(--academic-green-dark, #0b2f27);
  color: var(--academic-ivory, #f3ebd9);
  border-top: 2px solid var(--academic-brass, #a49470);
}

.footer-container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 48px 20px 20px;
  box-sizing: border-box;
}

.footer-grid {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1fr) minmax(0, 1fr);
  gap: 48px;
}

.footer-column { min-width: 0; }

.footer-heading {
  margin: 0 0 22px;
  color: var(--academic-ivory, #f3ebd9);
  font-family: 'Noto Serif Display', Georgia, serif;
  font-size: 1.25rem;
  line-height: 1.3;
  font-weight: 600;
  font-variant-numeric: lining-nums;
}

.footer-links {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 13px;
}

.footer-links a,
.footer-contact-line {
  color: rgba(243, 235, 217, .88);
  text-decoration: none;
  font-family: Arial, sans-serif;
  font-size: .9rem;
  line-height: 1.55;
  transition: color .2s ease;
  overflow-wrap: anywhere;
}

.footer-links a:hover,
.footer-contact-line:hover { color: #fff; }

.footer-links a:focus-visible,
.footer-contact-line:focus-visible {
  outline: 2px solid var(--academic-brass, #a49470);
  outline-offset: 3px;
}

.footer-contact-block { margin: 0 0 20px; }

.footer-contact-label {
  margin-bottom: 5px;
  color: rgba(243, 235, 217, .70);
  font: 600 .73rem/1.5 Arial, sans-serif;
  text-transform: uppercase;
  letter-spacing: .035em;
}

.footer-contact-line {
  display: flex;
  align-items: flex-start;
  gap: 9px;
  margin-bottom: 5px;
}

.footer-icon {
  display: block;
  width: 17px;
  height: 17px;
  flex: 0 0 17px;
  margin-top: 2px;
  color: var(--academic-ivory, #f3ebd9);
}

.footer-bottom {
  border-top: 1px solid rgba(164, 148, 112, .38);
  margin-top: 32px;
  padding-top: 18px;
  text-align: center;
  color: rgba(243, 235, 217, .65);
  font: 400 .8rem/1.6 Arial, sans-serif;
}

@media (max-width: 900px) {
  .footer-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 34px; }
}

@media (max-width: 600px) {
  .footer-container { padding: 34px 18px 20px; }
  .footer-grid { grid-template-columns: minmax(0, 1fr); gap: 28px; }
  .footer-heading { font-size: 1.15rem; margin-bottom: 15px; }
  .footer-bottom { margin-top: 26px; }
}
</style>
