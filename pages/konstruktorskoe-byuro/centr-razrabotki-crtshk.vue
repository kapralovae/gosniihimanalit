<template>
  <div class="kb-page">
    <div class="container">
      <nav class="breadcrumb" aria-label="Хлебные крошки">
        <NuxtLink to="/">Главная</NuxtLink>
        <span class="separator" aria-hidden="true">/</span>
        <NuxtLink to="/konstruktorskoe-byuro">Конструкторское бюро</NuxtLink>
        <span class="separator" aria-hidden="true">/</span>
        <span class="current" aria-current="page">Центр разработки технических средств химического контроля</span>
      </nav>

      <div class="page-header">
        <div class="center-logo">
          <img
            src="/images/crtshk-logo.svg"
            alt="Эмблема ЦРТСХК"
            class="center-logo-image"
            width="343"
            height="439"
            decoding="async"
          />
        </div>
        <h1 class="page-title">Центр разработки технических средств химического контроля (ЦРТСХК)</h1>
      </div>

      <section class="about-overview" aria-labelledby="about-title-1">
        <h2 id="about-title-1" class="section-title">О центре</h2>
        <div class="about-grid">
          <div class="competency-card about-intro">
            <p>Центр разработки технических средств химического контроля (ЦРТСХК) АО «ГосНИИхиманалит» объединяет учёных, преподавателей университетов, инженеров-конструкторов, разработчиков электронной аппаратуры, специалистов в области системного и прикладного программирования, инженеров-технологов и технических писателей.</p>
          </div>
          <section class="competency-card" aria-labelledby="about-title-2">
            <h3 id="about-title-2" class="competency-title">Научно-технические и инженерные возможности</h3>
            <p>Объединение специалистов различных профилей под единым опытным научно-техническим руководством позволяет осуществлять комплексную разработку изделий — от постановки задачи и проведения исследований до создания опытных образцов, их испытаний и подготовки к серийному производству.</p>
            <p>Инженерные компетенции Центра охватывают аналоговую, цифровую и силовую электронику, микропроцессорную технику, разработку устройств на базе программируемых логических интегральных схем, оптоэлектронику, точную механику, электромеханику, измерительную технику, системы связи и управления, встроенное, системное и прикладное программное обеспечение.</p>
            <p>Для решения задач, требующих специальных знаний и компетенций, к разработкам привлекаются учёные и профильные специалисты высших учебных заведений.</p>
          </section>
          <section class="competency-card" aria-labelledby="about-title-3">
            <h3 id="about-title-3" class="competency-title">Коллектив и преемственность поколений</h3>
            <p>Особое внимание в ЦРТСХК уделяется сохранению и развитию отечественных научных и инженерных традиций, преемственности поколений, подготовке и профессиональному становлению молодых специалистов.</p>
            <p>Центр поддерживает тесные связи с ведущими техническими вузами Санкт-Петербурга. На базе Центра студенты проходят практическую подготовку, а некоторые из них уже в период обучения начинают свою трудовую деятельность и принимают непосредственное участие в научно-исследовательских и опытно-конструкторских работах.</p>
            <p>Совместная работа опытных специалистов, молодых инженеров и студентов способствует передаче накопленных знаний и опыта, развитию самостоятельного технического мышления и формированию современной инженерной культуры. Она воспитывает чувство причастности к большому и важному делу.</p>
            <p>В коллективе особенно ценятся творческая инициатива, самостоятельность мышления, профессиональная добросовестность, взаимное уважение, готовность учиться и делиться знаниями. Доброжелательная, тёплая рабочая атмосфера, современное техническое оснащение и рациональная организация труда создают благоприятные условия для раскрытия творческого потенциала каждого сотрудника.</p>
          </section>
        </div>
      </section>

      <div class="promo-banner">
        <img
          src="/images/crtshk.webp"
          alt="ЦРТСХК — Центр разработки технических средств химического контроля"
          class="promo-image"
          loading="lazy"
          decoding="async"
        />
      </div>

      <section class="competencies-section" aria-labelledby="competencies-title">
        <h2 id="competencies-title" class="section-title">Компетенции центра</h2>

        <section
          v-for="(group, groupIndex) in competencyGroups"
          :key="group.title"
          class="competency-group"
          :aria-labelledby="'competency-group-' + groupIndex"
        >
          <h3 :id="'competency-group-' + groupIndex" class="group-title">{{ group.title }}</h3>
          <div class="competencies" :class="{ 'equipment-grid': groupIndex === 0 }">
            <article
              v-for="item in group.items"
              :key="item.title"
              class="competency-card"
            >
              <h4 class="competency-title">{{ item.title }}</h4>
              <ul class="competency-list">
                <li v-for="entry in item.entries" :key="entry">{{ entry }}</li>
              </ul>
            </article>
          </div>
        </section>
      </section>

      <section class="standards-note" aria-labelledby="standards-title">
        <h2 id="standards-title" class="section-subtitle">Стандартизация и обеспечение качества</h2>
        <p>Разработки ведутся в соответствии с требованиями применимых межгосударственных и национальных стандартов (ГОСТ и ГОСТ Р). Система менеджмента качества АО «ГосНИИхиманалит» соответствует требованиям ГОСТ Р ИСО 9001-2015.</p>
      </section>
    </div>
  </div>
</template>

<script setup>
const competencyGroups = [
  {
    "title": "Приборы, системы и комплексы",
    "items": [
      {
        "title": "Химический и радиационный контроль",
        "entries": [
          "Носимые и стационарные приборы контроля загазованности воздуха и уровня радиоактивного заражения.",
          "Приборы и системы обнаружения утечек компонентов жидких ракетных топлив.",
          "Анализаторы воды и технических жидкостей."
        ]
      },
      {
        "title": "Контроль параметров обитаемости и окружающей среды",
        "entries": [
          "Носимые и стационарные приборы контроля параметров обитаемости.",
          "Распределённые стационарные системы газового контроля и контроля параметров обитаемости.",
          "Распределённые системы измерения различных видов излучения, электрических и других физических величин.",
          "Стационарное и переносное автоматическое метеорологическое оборудование."
        ]
      },
      {
        "title": "Медицинское приборостроение",
        "entries": [
          "Медицинские приборы.",
          "Средства контроля функционального состояния оператора."
        ]
      },
      {
        "title": "Оптико-электронная аппаратура и электроприводы",
        "entries": [
          "Электронные и электромеханические узлы оптико-электронных комплексов и платформ.",
          "Контроллеры, сервоприводы и электроприводы на базе бесколлекторных двигателей постоянного тока (BLDC)."
        ]
      },
      {
        "title": "Искусственный интеллект",
        "entries": [
          "Промышленное машинное зрение.",
          "Автономные приборы различного назначения."
        ]
      }
    ]
  },
  {
    "title": "Инженерные решения и разработка ПО",
    "items": [
      {
        "title": "Электроника, автоматика и источники питания",
        "entries": [
          "Разработка электрических принципиальных схем, проектирование и трассировка печатных плат. Проектирование цифровых устройств на базе ПЛИС.",
          "Универсальные программируемые логические контроллеры (ПЛК).",
          "Источники напряжения и тока мощностью от 1 Вт до 100 и более кВт (модульного типа), в том числе с программируемыми выходными характеристиками (сварка, гальваника)."
        ]
      },
      {
        "title": "Сбор данных, цифровая связь и телеметрия",
        "entries": [
          "Пульты сбора и обработки данных, автоматизированные рабочие места (АРМ) операторов.",
          "Системы цифровой связи и телеметрии на основе технологий LoRa, LTE и NB-IoT."
        ]
      },
      {
        "title": "Встроенное и прикладное программное обеспечение",
        "entries": [
          "Встроенное программное обеспечение на языках C и C++ для микроконтроллеров.",
          "Специализированное программное обеспечение для ОС Windows и Linux.",
          "Мобильные приложения для Android.",
          "Веб-приложения, включая клиентскую и серверную части."
        ]
      },
      {
        "title": "Механика, прототипирование и испытательное оборудование",
        "entries": [
          "Проектирование механических конструкций, механизмов и комплектующих изделий.",
          "Разработка испытательного оборудования."
        ]
      }
    ]
  }
]

useHead({
  title: 'Центр разработки технических средств химического контроля — ГосНИИхиманалит',
  meta: [{
    name: 'description',
    content: 'ЦРТСХК АО «ГосНИИхиманалит»: научно-технические и инженерные возможности, разработка приборов, электроники, программного обеспечения, систем связи и управления.'
  }]
})
</script>

<style scoped>
.kb-page {
  min-height: 100vh;
  padding: 2rem 0;
}

.container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 20px;
}

.breadcrumb {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 2rem;
  font-size: 14px;
}
.breadcrumb a { color: #103d33; text-decoration: none; }
.breadcrumb a:hover { text-decoration: underline; }
.separator { color: #9ca3af; }
.current { color: #62685f; }

.page-header {
  text-align: center;
  margin-bottom: 2rem;
}

.page-title {
  color: #103d33;
  font-size: 2rem;
  font-weight: 700;
  line-height: 1.3;
}

.center-logo {
  display: flex;
  justify-content: center;
  align-items: center;
  margin: 0 auto 2rem;
}
.center-logo-image {
  display: block;
  width: min(240px, 62vw);
  height: auto;
  max-width: 100%;
  object-fit: contain;
}

.promo-banner {
  width: 100%;
  margin: 0 auto 2rem;
  overflow: hidden;
  border-radius: 8px;
  box-shadow: 0 5px 16px rgba(16, 61, 51, .11);
}
.promo-image {
  display: block;
  width: 100%;
  height: auto;
}

.about-overview {
  margin-bottom: 2rem;
}
.about-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px;
}
.about-grid > .competency-card {
  grid-column: span 1;
}
.about-grid > .about-intro {
  grid-column: 1 / -1;
}

.section-subtitle {
  margin: 0 0 12px;
  color: #103d33;
  font-size: 1.3rem;
  font-weight: 600;
  line-height: 1.35;
}

.about-overview p, .standards-note p {
  margin: 0 0 12px;
  color: #37433b;
  font-size: 1rem;
  line-height: 1.75;
  overflow-wrap: break-word;
}
.about-overview p:last-child, .standards-note p:last-child { margin-bottom: 0; }

.competencies-section {
  margin: 2.4rem 0 0;
}

.section-title {
  margin: 0 0 1.2rem;
  padding-bottom: .65rem;
  border-bottom: 1px solid #b5a888;
  color: #103d33;
  font-size: 1.75rem;
  font-weight: 700;
  line-height: 1.3;
}

.competency-group {
  margin-bottom: 1.65rem;
}

.group-title {
  margin: 0 0 12px;
  color: #103d33;
  font-size: 1.25rem;
  font-weight: 600;
  line-height: 1.4;
}

.competencies {
  display: grid;
  grid-template-columns: repeat(6, minmax(0, 1fr));
  gap: 12px;
  align-items: stretch;
}

.competency-card {
  min-width: 0;
  grid-column: span 3;
  background: #fbfaf5;
  border: 1px solid #d8d5c7;
  border-top: 2px solid #103d33;
  border-radius: 5px;
  padding: 18px 19px;
  overflow-wrap: break-word;
}

/* Первые два направления имеют более подробные перечни.
   Три оставшихся карточки первого раздела располагаются в одном ряду. */
.equipment-grid .competency-card:nth-child(n + 3) {
  grid-column: span 2;
}

.competency-title {
  margin: 0 0 10px;
  padding-bottom: 9px;
  border-bottom: 1px solid #e1dfd3;
  color: #103d33;
  font-size: 1.075rem;
  line-height: 1.38;
  font-weight: 600;
}

.competency-list {
  list-style: none;
  padding: 0;
  margin: 0;
}

.competency-list li {
  position: relative;
  padding: 5px 0 5px 14px;
  color: #414b42;
  font-size: .925rem;
  line-height: 1.62;
}

.competency-list li::before {
  content: '';
  position: absolute;
  top: 14px;
  left: 1px;
  width: 5px;
  height: 5px;
  border-radius: 50%;
  background: #407263;
}

.standards-note {
  margin-top: 1.8rem;
  padding: 18px 23px;
  background: #e6e9dc;
  border: 1px solid #d0d5c6;
  border-left: 4px solid #103d33;
  border-radius: 5px;
}

.standards-note .section-subtitle {
  margin-bottom: 8px;
}

@media (max-width: 960px) {
  .competencies {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
  .competency-card,
  .equipment-grid .competency-card:nth-child(n + 3) {
    grid-column: span 1;
  }
}

@media (max-width: 768px) {
  .kb-page { padding: 1.25rem 0 2rem; }
  .container { padding: 0 14px; }
  .breadcrumb { margin-bottom: 1.25rem; font-size: 13px; }
  .page-header { margin-bottom: 1.25rem; }
  .page-title { font-size: 1.55rem; }
  .promo-banner { margin-bottom: 1.25rem; }
  .center-logo { margin-bottom: 1.25rem; }
  .center-logo-image { width: min(195px, 60vw); }
  .about-overview { margin-bottom: 1.25rem; }
  .about-grid { grid-template-columns: minmax(0, 1fr); gap: 10px; }
  .section-subtitle { font-size: 1.18rem; }
  .about-overview p, .standards-note p { font-size: .96rem; line-height: 1.65; }
  .competencies-section { margin-top: 1.7rem; }
  .section-title { font-size: 1.5rem; }
  .group-title { font-size: 1.15rem; }
  .competency-card { padding: 14px; }
  .standards-note { padding: 15px; }
}

@media (max-width: 600px) {
  .competencies { grid-template-columns: minmax(0, 1fr); gap: 10px; }
}

/* Компактная шапка ЦРТСХК */
.page-header {
  display: grid;
  grid-template-columns: 120px minmax(0, 1fr);
  align-items: center;
  gap: 28px;
  text-align: left;
}

.page-header .center-logo {
  margin: 0;
}

.page-header .center-logo-image {
  width: 100%;
  height: auto;
}

.page-header .page-title {
  margin: 0;
  transform: translateY(10px);
}

@media (max-width: 768px) {
  .page-header {
    grid-template-columns: 80px minmax(0, 1fr);
    gap: 14px;
  }

  .page-header .page-title {
    font-size: clamp(1.05rem, 3.8vw, 1.35rem);
    transform: translateY(4px);
  }
}

</style>
