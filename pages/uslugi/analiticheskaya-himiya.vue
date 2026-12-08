<template>
  <div class="service-page">
    <div class="container">
      <!-- Хлебные крошки -->
      <nav class="breadcrumb">
        <NuxtLink to="/">Главная</NuxtLink>
        <span class="separator">/</span>
        <NuxtLink to="/uslugi">Услуги</NuxtLink>
        <span class="separator">/</span>
        <span class="current">Аналитическая химия</span>
      </nav>
      
      <h1 class="page-title">Испытательная химико-аналитическая лаборатория</h1>
      
      <div class="service-content">

        <!-- 1. История аккредитации -->
        <div class="info-card">
          <p>
            Испытательная химико-аналитическая лаборатория АО «ГосНИИхиманалит» с 2005 года аккредитована
            Федеральным агентством по техническому регулированию и метрологии (Росстандарт) на техническую компетентность.
          </p>
          <p>
            Аккредитация и подтверждение компетентности лаборатории на сегодняшний день остаются в ведении Росстандарта.
          </p>
          <p>
            В 2013 году лаборатория внесена в реестр организаций, оказывающих услуги по проведению аттестации
            рабочих мест по условиям труда (с 1 января 2014 г. специальной оценки условий труда).
          </p>
          <p>
            Система менеджмента качества АО «ГосНИИхиманалит» подтверждена сертификатом соответствия
            (ГОСТ ISO 9001-2015, ГОСТ РВ 0015-002-2012).
          </p>
          <p>
            В 2018 году лаборатория аккредитована национальным органом по аккредитации — Федеральной службой по аккредитации
            (Росаккредитация), являющейся федеральным органом исполнительной власти, и действующей в соответствии
            с Федеральным законом от 28 декабря 2013 года № 412-ФЗ «Об аккредитации в национальной системе аккредитации».
          </p>
        </div>

        <!-- 2. Информация о лаборатории -->
        <div class="info-card">
          <p class="service-intro">
            Испытательная химико-аналитическая лаборатория АО «ГосНИИхиманалит»
          </p>
          <div class="accreditation-info">
            <p><strong>Уникальный номер записи в РАЛ Росаккредитации:</strong> RA.RU.21HH60</p>
            <p>
              <a 
                href="https://pub.fsa.gov.ru/ral/view/32900/applicant"
                target="_blank" 
                rel="noopener"
                class="external-link"
              >
                Информация в реестре аккредитованных лиц ФСА →
              </a>
            </p>
            <p><strong>Номер записи в РАЛ Росстандарта:</strong> РОСС СОБ 7.00128.2021 (от 04.12.2018)</p>
            <p><strong>Аккредитация Росстандарта:</strong> с 2005 года</p>
            <p><strong>СМК сертифицирована:</strong> ГОСТ ISO 9001–2015, ГОСТ РВ 0015–002–2012</p>
            <p><strong>Лицензия Минпромторга РФ:</strong> на химико-аналитические исследования высокотоксичных веществ в объектах окружающей среды</p>
          </div>
        </div>
        
        <!-- 3. Особенности -->
        <h2 class="section-subtitle">Особенности</h2>
        <div class="info-card">
          <p>
            Лаборатория АО «ГосНИИхиманалит» является единственной в России, аккредитованной на проведение измерений
            содержания токсичных химикатов в воздухе рабочей зоны, атмосферном воздухе, промышленных выбросах,
            водах (сточных и природных), грунтах, на поверхностях.
          </p>
          <p>
            Кроме этого лаборатория имеет большой опыт работы с аварийно химическими опасными веществами (АХОВ).
            Лаборатория имеет все необходимые разрешительные документы и технические средства для работы с веществами подобного класса.
          </p>
        </div>
        
        <!-- 4. Специализация -->
        <h2 class="section-subtitle">Специализация и направления деятельности</h2>
        <div class="specialization-grid">
          <div class="spec-card">
            <h3>Научные исследования и анализ</h3>
            <p>Количественный и качественный анализ, техническое и химико-аналитическое сопровождение технологических процессов на производствах.</p>
          </div>
          <div class="spec-card">
            <h3>Исследования высокотоксичных веществ</h3>
            <p>Объекты окружающей среды: воздух (в т.ч. рабочей зоны), вода, почва.</p>
          </div>
          <div class="spec-card">
            <h3>Опыт и оборудование</h3>
            <p>Богатый опыт, современное оборудование и высокая квалификация сотрудников обеспечивают идентификацию соединений и веществ с высокой точностью.</p>
          </div>
        </div>
        
        <!-- 5. Химический анализ -->
        <h2 class="section-subtitle">Химический анализ</h2>
        <div class="info-card">
          <ul class="capabilities-list">
            <li><span class="list-icon"><SiteIcon name="check" :size="17" /></span>Воздух рабочей зоны</li>
            <li><span class="list-icon"><SiteIcon name="check" :size="17" /></span>Атмосферный воздух, включая воздух замкнутых помещений жилых и общественных зданий, селитебной территории, дворовых территорий и жилых застроек, улиц, дорог</li>
            <li><span class="list-icon"><SiteIcon name="check" :size="17" /></span>Питьевая вода, включая расфасованную в емкости (минеральной), централизованных систем водоснабжения, систем горячего водоснабжения, нецентрализованных систем водоснабжения (скважин и колодцев)</li>
            <li><span class="list-icon"><SiteIcon name="check" :size="17" /></span>Природная вода, включая поверхностную, подземную, морскую, источники водоснабжения, грунтовую, плавательных бассейнов и аквапарков, снежный покров, атмосферные осадки</li>
            <li><span class="list-icon"><SiteIcon name="check" :size="17" /></span>Сточная вода, включая очищенную, промышленную, ливневую, хозяйственно-бытовую воду</li>
            <li><span class="list-icon"><SiteIcon name="check" :size="17" /></span>Грунт — включая горные породы, почвы, техногенные образования (в том числе отходы производства и потребления), органические удобрения (компосты), торфы, строительные конструкции, водные вытяжки материалов различного состава, твердые объекты окружающей среды, а также производственные и бытовые отходы</li>
            <li><span class="list-icon"><SiteIcon name="check" :size="17" /></span>Донные отложения — включая илы, шлам сточных вод, осадки (в том числе сброженные), осадок сточных вод, водные вытяжки материалов различного состава, твердые объекты окружающей среды</li>
          </ul>
        </div>
        
        <!-- 6. Физические факторы -->
        <h2 class="section-subtitle">Физические факторы</h2>
        <div class="info-card">
          <ul class="capabilities-list">
            <li><span class="list-icon"><SiteIcon name="check" :size="17" /></span>Электромагнитное излучение (ЭМИ), магнитное и электрическое поле промышленной частоты, радиочастотного диапазона</li>
            <li><span class="list-icon"><SiteIcon name="check" :size="17" /></span>Вибрация (общая и локальная)</li>
            <li><span class="list-icon"><SiteIcon name="check" :size="17" /></span>Световая среда (освещенность, уровень пульсации, блесткость)</li>
            <li><span class="list-icon"><SiteIcon name="check" :size="17" /></span>Звуковая среда (инфразвук, ультразвук; производственный шум и звук слышимого диапазона)</li>
            <li><span class="list-icon"><SiteIcon name="check" :size="17" /></span>Аэроионный состав воздуха</li>
            <li><span class="list-icon"><SiteIcon name="check" :size="17" /></span>Микроклимат в теплый и холодный период (влажность, скорость движения воздуха, температура, тепловая нагрузка среды (ТНС-индекс), уровень инфракрасного (теплового) излучения)</li>
            <li><span class="list-icon"><SiteIcon name="check" :size="17" /></span>Ультрафиолетовое (УФ) излучение</li>
          </ul>
        </div>
        
        <!-- 7. Ресурсы и опыт -->
        <h2 class="section-subtitle">Ресурсы и опыт</h2>
        <div class="info-card">
          <p>
            Лаборатория располагает подготовленными площадями и уникальным оборудованием для выполнения работ.
            Персонал лаборатории имеет большой опыт проведения химико-аналитических научно-исследовательских работ.
          </p>
          <p>
            Лаборатория, помимо промышленных загрязнителей, имеет большой опыт и работает с токсичными химикатами,
            ирритантами (веществами раздражающего действия), компонентами топлив, аварийно химическими опасными веществами (АХОВ).
          </p>
          <p>
            В рамках своей области аккредитации лаборатория может проводить широкий спектр работ: услуги по производственному
            и экологическому контролю, специальной оценке условий труда. Среди заказчиков: МЧС, МВД,
            учреждения здравоохранения, промышленные предприятия.
          </p>
        </div>
        
        <!-- 8. Работы, выполненные специалистами (В КОНЦЕ) -->
        <h2 class="section-subtitle">Работы, выполненные специалистами лаборатории</h2>
        <div class="clients-grid">
          <div v-for="client in clients" :key="client.category" class="client-category">
            <h3>{{ client.category }}</h3>
            <p>{{ client.names }}</p>
          </div>
        </div>

      </div>
    </div>
  </div>
</template>

<script setup>
const clients = [
  { category: 'Спец. объекты', names: 'Федеральное управление по безопасному хранению и уничтожению химического оружия, ФГУП «Атомфлот»' },
  { category: 'Химическая промышленность', names: 'АО «Завод художественных красок «Невская палитра», ООО «Тикурилла»' },
  { category: 'Нефтехимическая отрасль', names: 'ОАО «РПК-Высоцк «ЛУКОЙЛ», ООО «Транснефть»' },
  { category: 'МЧС', names: 'ФГКУ «37 отряд ФПС по Ленинградской области»' },
  { category: 'Транспорт', names: 'ГУП «Петербургский Метрополитен», СПб ГУП «ПАССАЖИРАВТОТРАНС» (автобусные парки), Северо-Западный бассейновый филиал ФГУП «Росморпорт» (вспомогательные суда и ледоколы), АО «Авиакомпания «Россия», Филиал «Аэронавигация Северо-Запада» Архангельский центр ОВД' },
  { category: 'Наука и образование', names: 'ФГБОУ ВПО «ГУМРФ имени адмирала С.О.Макарова», Санкт-Петербургский государственный университет аэрокосмического приборостроения' },
  { category: 'Культура и искусство', names: 'Большой Санкт-Петербургский государственный цирк' },
  { category: 'Учреждения здравоохранения', names: 'Смоленская областная клиническая стоматологическая поликлиника, Саратовский медицинский центр Федерального медико-биологического агентства, Центр гигиены и эпидемиологии Федерального медико-биологического агентства' },
  { category: 'Морские порты', names: 'ПАО «Мурманский Морской Торговый Порт», ООО «Порт Выборгский»' },
  { category: 'Другие', names: 'ООО «Евровзрывпром», ООО «Лабиринт», ЗАО «Вилаш», АО «Респираторный комплекс», ООО «Ленинградский краностроительный завод»' }
]

useHead({
  title: 'Аналитическая химия - ГосНИИхиманалит',
  meta: [
    { 
      name: 'description', 
      content: 'Испытательная химико-аналитическая лаборатория ГосНИИхиманалит: анализ отравляющих веществ, экологический контроль' 
    }
  ]
})
</script>

<style scoped>
.service-page {
  min-height: 100vh;
  padding: 2rem 0;
}

.container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 20px;
}

/* Хлебные крошки */
.breadcrumb {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 2rem;
  font-size: 14px;
  flex-wrap: wrap;
}

.breadcrumb a {
  color: #103d33;
  text-decoration: none;
}

.breadcrumb a:hover {
  text-decoration: underline;
}

.separator {
  color: #9ca3af;
}

.current {
  color: #6b7280;
}

.page-title {
  font-size: 2rem;
  font-weight: 700;
  color: #103d33;
  margin-bottom: 2rem;
  text-align: center;
}

.service-intro {
  font-size: 1.125rem;
  color: #4b5563;
  line-height: 1.8;
  margin-bottom: 1rem;
}

.section-subtitle {
  font-size: 1.5rem;
  font-weight: 600;
  color: #103d33;
  margin: 2rem 0 1rem;
}

.info-card {
  background: #fff;
  border: 1px solid #e5e7eb;
  border-left: 4px solid #103d33;
  border-radius: 8px;
  padding: 1.5rem;
  margin-bottom: 1.5rem;
}

.info-card p {
  color: #4b5563;
  line-height: 1.8;
  margin-bottom: 0.75rem;
}

.specialization-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 20px;
  margin-bottom: 1.5rem;
}

.spec-card {
  background: #fff;
  border: 1px solid #e5e7eb;
  border-left: 4px solid #103d33;
  border-radius: 8px;
  padding: 1.5rem;
}

.spec-card h3 {
  color: #103d33;
  font-size: 1.1rem;
  margin-bottom: 0.75rem;
}

.spec-card p {
  color: #4b5563;
  line-height: 1.6;
  font-size: 0.95rem;
}

@media (max-width: 900px) {
  .specialization-grid {
    grid-template-columns: 1fr;
  }
}

.accreditation-info {
  margin-top: 1rem;
  padding: 1rem;
  background: #f0f5f0;
  border-radius: 4px;
}

.accreditation-info p {
  margin-bottom: 0.5rem;
}

.external-link {
  color: #103d33;
  text-decoration: underline;
  font-weight: 600;
  transition: color 0.3s;
}

.external-link:hover {
  color: #0b2f27;
}

.capabilities-list {
  list-style: none;
  padding: 0;
}

.capabilities-list li {
  display: flex;
  align-items: flex-start;
  gap: 10px;
  padding: 0.75rem 0;
  border-bottom: 1px solid #f0f0f0;
  color: #4b5563;
  line-height: 1.6;
}

.capabilities-list li:last-child {
  border-bottom: none;
}

.list-icon {
  color: #103d33;
  font-weight: 700;
  font-size: 1.25rem;
  flex-shrink: 0;
  margin-top: 2px;
}

/* Клиенты */
.clients-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 20px;
}

.client-category {
  background: #fff;
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  padding: 1rem 1.5rem;
}

.client-category h3 {
  color: #103d33;
  margin-bottom: 0.5rem;
  font-size: 16px;
}

.client-category p {
  color: #4b5563;
  font-size: 14px;
  line-height: 1.6;
}

@media (max-width: 768px) {
  .clients-grid {
    grid-template-columns: 1fr;
  }
  
  .page-title {
    font-size: 1.5rem;
  }
  
  .section-subtitle {
    font-size: 1.25rem;
  }
}
</style>