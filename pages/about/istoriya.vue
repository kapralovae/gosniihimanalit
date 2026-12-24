<template>
  <div class="history-page">
    <div class="container">
      <nav class="breadcrumb" aria-label="Хлебные крошки">
        <NuxtLink to="/">Главная</NuxtLink>
        <span class="separator" aria-hidden="true">/</span>
        <NuxtLink to="/about/kontakty">Об организации</NuxtLink>
        <span class="separator" aria-hidden="true">/</span>
        <span class="current" aria-current="page">История</span>
      </nav>

      <header class="history-header">
        <h1 class="page-title">История предприятия</h1>
        <p class="history-intro">
          История АО «ГосНИИхиманалит» начинается 1 февраля 1936 года
          с создания научно-исследовательского института № 5.
          Основные этапы развития предприятия представлены в хронологии.
        </p>
      </header>

      <nav class="period-nav" aria-label="Периоды истории">
        <a
          v-for="group in historyPeriods"
          :key="group.id"
          :href="'#history-' + group.id"
          class="period-link"
        >
          <span class="period-link-date">{{ group.period }}</span>
          <span>{{ group.title }}</span>
        </a>
      </nav>

      <section
        v-for="group in historyPeriods"
        :id="'history-' + group.id"
        :key="group.id"
        class="history-period"
        :aria-labelledby="'history-title-' + group.id"
      >
        <header class="period-heading">
          <h2 :id="'history-title-' + group.id">{{ group.title }}</h2>
          <span class="period-range">{{ group.period }}</span>
        </header>

        <ol class="timeline">
          <li
            v-for="event in group.events"
            :key="event.year"
            class="timeline-item"
          >
            <div class="timeline-year">{{ event.year }}</div>
            <article class="timeline-content">
              <h3>{{ event.title }}</h3>
              <p v-for="(paragraph, index) in event.paragraphs" :key="index">
                {{ paragraph }}
              </p>
            </article>
          </li>
        </ol>
      </section>
    </div>
  </div>
</template>

<script setup>
useSeoMeta({
  title: 'История предприятия — ГосНИИхиманалит',
  description: 'История АО «ГосНИИхиманалит» с 1936 по 2010 год: основание института, основные этапы научной и промышленной деятельности, развитие приборостроения.'
})

const historyPeriods = [
  {
    "id": "formation",
    "period": "1936–1950-е",
    "title": "Основание и становление института",
    "events": [
      {
        "year": "1 февраля 1936",
        "title": "Основание НИИ №5",
        "paragraphs": [
          "Правительство СССР ставит задачу: объединить разработку методов и средств химической разведки. Для этого на базе лабораторий Ленинградского Технологического Института имени Ленсовета создают НИИ №5."
        ]
      },
      {
        "year": "1940-е",
        "title": "Работа института в военные годы",
        "paragraphs": [
          "Главным делом института становится защита человека от высокотоксичных и агрессивных веществ. Основным направлением работы становится создание армейских средств индивидуальной защиты кожи.",
          "В годы войны институт, его лаборатории и отделения эвакуируют в Пермскую и Московскую области. Там учёные продолжают разрабатывать свои технологии и анализировать общемировые образцы. По возвращении в Ленинград предприятие переводят в подчинение Государственного института прикладной химии."
        ]
      },
      {
        "year": "1950-е",
        "title": "Развитие защитных материалов",
        "paragraphs": [
          "Благодаря всесторонней исследовательской работе учёные создали уникальные изолирующие и фильтрующие материалы. Промышленность освоила востребованный продукт, который производится по сей день."
        ]
      }
    ]
  },
  {
    "id": "development",
    "period": "1960–1980-е",
    "title": "Научное и промышленное развитие",
    "events": [
      {
        "year": "1960-е",
        "title": "Новые научные направления и развитие базы",
        "paragraphs": [
          "После серии смен названий и статусов Ленинградское отделение (ЛенНИХИ) получает независимость от Черкасского и Казанского филиалов. Однако институт продолжает совместно подготавливать высококлассных специалистов химической промышленности.",
          "Бурный рост космической техники открывает перед институтом новые научные горизонты. Чтобы решать эти задачи, компания активно приглашает выпускников вузов. Молодые специалисты быстро и гармонично становятся частью команды: они успешно поддерживают привычные направления и развивают передовые технологии.",
          "Из-за притока новых сотрудников в прежних корпусах становится тесно. Управление решает строиться самостоятельно, хозяйственным путём. Предприятие возводит новую современную научно-производственную базу.",
          "Институт получает статус головной организации по разработке средств и методов обнаружения и распознавания высокотоксичных веществ. Работу делят на два главных направления — физическое и химическое."
        ]
      },
      {
        "year": "1970-е",
        "title": "Расширение научных задач и кадрового состава",
        "paragraphs": [
          "ЛенНИХИ организует новые кафедры для подготовки профильных специалистов. Сотрудники формируют и оснащают первые лаборатории.",
          "Безопасность при работе с агрессивными компонентами ракетного топлива становится государственным вызовом. Институту поручают новую задачу: учёные создают надежные средства индивидуальной защиты и проектируют приборы, датчики и системы индикации, которые определяют уровень загазованности окружающей среды.",
          "Государство постановляет усилить разработку и производство средств радиационной, химической и бактериологической разведки. Чтобы справиться с этим масштабным проектом, институт получает разрешение увеличить штат почти в два раза.",
          "Новый статус института — головная организация по разработке технических средств химической разведки и контроля. ЛенНИХИ получает обновлённое имя, теперь «ХИМАНАЛИТ»."
        ]
      },
      {
        "year": "1980-е",
        "title": "Становление ГосНИИхиманалита",
        "paragraphs": [
          "«ГосНИИхиманалит» становится головной организацией отрасли по разработке методов и средств химической разведки и контроля объектов окружающей среды.\nКоманда регулярно подтверждает статус базовой организации. Институт отвечает за стандартизацию, метрологию и испытания при проведении научных исследований и опытно-конструкторских работ.",
          "Благодаря самостоятельным научным направлениям команда смогла одновременно разработать и поставить на снабжение армии десятки приборов для индикации отравляющих веществ. Специальное оборудование и система метрологической аттестации стали фундаментом для работы нового испытательного центра.",
          "Институт преодолевает проблему текучести кадров, а число квалифицированных сотрудников уверенно растет. Вскоре Государственная комиссия успешно принимает весь комплекс НИИ в эксплуатацию. Промышленные корпуса и жилые дома полностью обустроены — они эффективно служат предприятию и сегодня."
        ]
      }
    ]
  },
  {
    "id": "new-stage",
    "period": "1990–2010",
    "title": "Новый этап развития",
    "events": [
      {
        "year": "1990-е",
        "title": "Международное сотрудничество",
        "paragraphs": [
          "Предприятие выходит на мировой уровень: институт участвует в реализации Международной конвенции о запрещении химического оружия. Для Российского агентства по боеприпасам команда разработала уникальную систему технических средств. Комплекс позволяет эффективно сопровождать международные инспекции на базах хранения и уничтожения химического арсенала."
        ]
      },
      {
        "year": "2000-е",
        "title": "Совершенствование технологий и процессов",
        "paragraphs": [
          "Накопленный потенциал в области войсковой и промышленной индикации помогает предприятию создавать приборы мирового уровня. Богатый опыт учёных и инженеров до сих пор позволяет находить и внедрять передовые методы химического анализа. Вместе с этим компания качественно меняет и совершенствует свои внутренние процессы."
        ]
      },
      {
        "year": "2001",
        "title": "Научно-методическая работа",
        "paragraphs": [
          "По приказу Минпромнауки России институт контролирует эффективность защиты информации от иностранных технических разведок на предприятиях химической, биологической, фармацевтической и медицинской отраслей. Сотрудники разрабатывают новую и обновляют действующую научно-методическую документацию."
        ]
      },
      {
        "year": "2003",
        "title": "Вхождение в корпорацию «Росхимзащита»",
        "paragraphs": [
          "По указам Президента РФ институт входит в состав корпорации «Росхимзащита». Предприятие включают в перечень стратегических объектов, которые обеспечивают химическую обороноспособность и безопасность государства."
        ]
      },
      {
        "year": "2006",
        "title": "Акционирование и автоматизация",
        "paragraphs": [
          "Институт меняет форму собственности: федеральное государственное унитарное предприятие преобразуется в открытое акционерное общество. При этом владельцем компании остаётся государство — сто процентов акций находятся в федеральной собственности.",
          "Институт повсеместно автоматизирует системы управления. Предприятие создаёт специальное аппаратное и программное обеспечение, тренажёры, машины войск РХБ защиты. Учёные развивают комплексы дистанционного мониторинга и системы автоматизированного принятия решений, способные оперативно справляться со сложными информационно-расчётными задачами."
        ]
      },
      {
        "year": "2008",
        "title": "Разработка оборудования для МЧС",
        "paragraphs": [
          "Новым этапом развития института становится разработка оборудования для нужд МЧС. Предприятие поставляет ведомству малогабаритные переносные приборы для экспресс-анализа. С помощью этих устройств специалисты оперативно проверяют состояние воздуха в рабочих зонах, измеряют промышленные выбросы в атмосферу и осуществляют технологический контроль.",
          "К направлениям работы добавляется оснащение специальных служб. Учёные создают приборы, которые помогают оперативникам выявлять растительные и синтетические наркотики."
        ]
      },
      {
        "year": "2010",
        "title": "Модернизация и повышение квалификации",
        "paragraphs": [
          "Стабильное финансовое положение позволяет институту планомерно повышать зарплаты, совершенствовать внешнюю инфраструктуру и внутреннее оснащение. Корпуса и территория вокруг них полностью меняют свой облик на современный. Сотрудники лабораторий регулярно повышают квалификацию и участвуют в крупных научных конференциях для обмена опытом, а сами отделения успешно проходят новые аккредитации."
        ]
      }
    ]
  }
]
</script>

<style scoped>
.history-page {
  --history-green: var(--academic-green, #103d33);
  --history-brass: var(--academic-brass, #a49470);
  --history-card: #faf6ea;
  --history-border: #d7cebb;
  --history-text: #343c35;

  min-height: 100vh;
  padding: 2rem 0 3rem;
}

.container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 20px;
}

.breadcrumb {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
  margin-bottom: 2rem;
  font-size: 14px;
}

.breadcrumb a {
  color: var(--history-green);
  text-decoration: none;
}

.breadcrumb a:hover {
  text-decoration: underline;
}

.separator,
.current {
  color: #77766a;
}

.history-header {
  text-align: center;
  padding-bottom: 1.65rem;
  border-bottom: 1px solid var(--history-brass);
}

.page-title {
  color: var(--history-green);
  font-size: clamp(2rem, 3.8vw, 2.5rem);
  font-weight: 700;
  line-height: 1.2;
  margin: 0 0 1rem;
}

.history-intro {
  max-width: 820px;
  margin: 0 auto;
  color: var(--history-text);
  line-height: 1.75;
  font-size: 1.125rem;
}

.period-nav {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 14px;
  margin: 1.5rem 0 2.5rem;
}

.period-link {
  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: 5px;
  padding: 16px 18px;
  color: var(--history-green);
  text-decoration: none;
  border: 1px solid var(--history-border);
  border-top: 3px solid var(--history-green);
  border-radius: 4px;
  background: var(--history-card);
  transition: background-color .15s, border-color .15s;
}

.period-link:hover {
  background: #e8e8d9;
  border-color: var(--history-green);
}

.period-link:focus-visible {
  outline: 2px solid var(--history-green);
  outline-offset: 3px;
}

.period-link-date {
  font-size: 1.15rem;
  font-weight: 700;
}

.history-period {
  margin-bottom: 2.75rem;
  scroll-margin-top: 100px;
}

.period-heading {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 8px 24px;
  border-bottom: 1px solid var(--history-brass);
  padding: 0 0 12px;
  margin-bottom: 24px;
}

.period-heading h2 {
  color: var(--history-green);
  font-size: clamp(1.35rem, 2.4vw, 1.75rem);
  line-height: 1.35;
  font-weight: 700;
  margin: 0;
}

.period-range {
  color: #655b44;
  white-space: nowrap;
  font-size: 1rem;
  font-weight: 600;
}

.timeline {
  list-style: none;
  margin: 0;
  padding: 0;
}

.timeline-item {
  --date-width: 188px;
  position: relative;
  display: grid;
  grid-template-columns: var(--date-width) minmax(0, 1fr);
  column-gap: 32px;
  padding-bottom: 20px;
}

.timeline-item::before {
  content: '';
  position: absolute;
  left: calc(var(--date-width) + 10px);
  top: 0;
  bottom: 0;
  width: 1px;
  background: var(--history-brass);
}

.timeline-item:first-child::before {
  top: 22px;
}

.timeline-item:last-child::before {
  bottom: auto;
  height: 22px;
}

.timeline-item::after {
  content: '';
  position: absolute;
  width: 11px;
  height: 11px;
  border-radius: 50%;
  border: 2px solid var(--history-card);
  background: var(--history-green);
  box-shadow: 0 0 0 1px var(--history-green);
  left: calc(var(--date-width) + 5px);
  top: 17px;
  box-sizing: border-box;
}

.timeline-year {
  color: var(--history-green);
  text-align: right;
  font-size: 1.18rem;
  font-weight: 700;
  line-height: 1.4;
  padding-top: 12px;
}

.timeline-content {
  min-width: 0;
  padding: 18px 22px;
  background: var(--history-card);
  border: 1px solid var(--history-border);
  border-radius: 4px;
  overflow-wrap: break-word;
}

.timeline-content h3 {
  color: var(--history-green);
  font-size: 1.2rem;
  font-weight: 700;
  line-height: 1.4;
  margin: 0 0 10px;
}

.timeline-content p {
  color: var(--history-text);
  line-height: 1.78;
  font-size: 1rem;
  margin: 0 0 12px;
}

.timeline-content p:last-child {
  margin: 0;
}

@media (max-width: 800px) {
  .period-nav {
    gap: 8px;
  }

  .period-link {
    padding: 12px;
  }

  .timeline-item {
    --date-width: 135px;
  }
}

@media (max-width: 600px) {
  .history-page {
    padding: 1.4rem 0 2rem;
  }

  .container {
    padding: 0 16px;
  }

  .breadcrumb {
    margin-bottom: 1.25rem;
  }

  .history-intro {
    font-size: 1rem;
  }

  .period-nav {
    grid-template-columns: 1fr;
    margin-bottom: 2rem;
  }

  .period-link {
    flex-direction: row;
    justify-content: flex-start;
    align-items: baseline;
    gap: 12px;
    border-top: 1px solid var(--history-border);
    border-left: 3px solid var(--history-green);
  }

  .period-link-date {
    min-width: 105px;
    font-size: .95rem;
    flex-shrink: 0;
  }

  .timeline-item {
    display: block;
    padding-left: 25px;
    padding-bottom: 18px;
  }

  .timeline-item::before {
    left: 7px;
  }

  .timeline-item::after {
    left: 2px;
    top: 17px;
  }

  .timeline-year {
    text-align: left;
    padding: 10px 0;
    font-size: 1.1rem;
  }

  .timeline-content {
    padding: 15px 16px;
  }

  .timeline-content p {
    line-height: 1.65;
  }
}
</style>
