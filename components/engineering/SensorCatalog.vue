<template>
  <section class="eng-panel">
    <h2>Справочник газовых датчиков FIGARO</h2>
    <p>Каталожная подборка: {{models.length}} моделей, модулей и изделий. <span class="eng-muted">Дата проверки в исходном комплекте: {{data.verified_as_of}}; не полный каталог производителя.</span></p>
    <div class="eng-filters eng-not-print">
      <label class="eng-label">Поиск<input v-model="search" type="search" placeholder="Модель, газ, характеристика" /></label>
      <label class="eng-label">Технология<select v-model="tech"><option value="">Все технологии</option><option v-for="t in technologies" :key="t">{{t}}</option></select></label>
      <label class="eng-label">Тип изделия<select v-model="kind"><option value="">Все типы</option><option v-for="k in kinds" :key="k">{{k}}</option></select></label>
      <button type="button" class="eng-secondary" @click="exportList">CSV</button>
    </div>
    <p class="eng-muted" aria-live="polite">Найдено: {{filtered.length}} / {{models.length}}. Выбрано для сравнения: {{compared.length}} / 3.</p>
    <div class="eng-table-wrap">
      <table class="eng-table eng-sensors"><thead><tr><th>Сравнить</th><th>Модель</th><th>Технология</th><th>Целевые газы</th><th>Диапазон</th><th>Статус сведений</th></tr></thead>
      <tbody><tr v-for="m in paged" :key="m.model" :class="{selected: selected?.model===m.model}">
        <td><input type="checkbox" :aria-label="'Сравнить '+m.model" :checked="compared.includes(m.model)" :disabled="compared.length>=3&&!compared.includes(m.model)" @change="toggle(m.model)" /></td>
        <td><button class="eng-link-button" type="button" @click="selected=m">{{m.model}}</button></td><td>{{m.tech}}</td><td>{{m.target}}</td><td>{{m.range}}</td><td>{{m.status}}</td>
      </tr></tbody></table>
    </div>
    <p v-if="!filtered.length">Ничего не найдено.</p>
    <div v-if="pages>1" class="eng-pagination eng-not-print"><button class="eng-secondary" :disabled="page===1" @click="page--">Назад</button><span>{{page}} / {{pages}}</span><button class="eng-secondary" :disabled="page===pages" @click="page++">Далее</button></div>
    <article v-if="selected" class="eng-inset">
      <div class="eng-work-top"><h3>{{selected.model}}</h3><button type="button" class="eng-secondary eng-not-print" @click="selected=null">Закрыть</button></div>
      <p>{{selected.note}}</p>
      <dl class="eng-spec"><template v-for="([label,value],i) in modelFields(selected)" :key="i"><dt>{{label}}</dt><dd>{{value}}</dd></template></dl>
      <p v-if="selected.details">{{selected.details}}</p>
      <details v-if="selected.cross_sensitivity" class="eng-inset">
        <summary>Перекрёстная чувствительность FECS44 (из исходного PDF)</summary>
        <p class="eng-muted">Справочные данные из предоставленной подборки при 20 °C. Не использовать как индивидуальную градуировку или универсальную поправку.</p>
        <div class="eng-table-wrap"><table class="eng-table"><thead><tr><th>Газ</th><th>Концентрация, ppm</th><th>Эквив. NH₃, ppm · FECS44-100</th><th>Эквив. NH₃, ppm · FECS44-200</th></tr></thead><tbody><tr v-for="r in selected.cross_sensitivity" :key="r[0]"><td v-for="(v,i) in r" :key="i">{{v}}</td></tr></tbody></table></div>
      </details>
      <a v-if="safeURL(selected.source)" :href="safeURL(selected.source)" target="_blank" rel="noopener noreferrer">Документация производителя ↗</a>
      <div class="eng-actions">
        <button v-if="helper(selected)" class="eng-primary" type="button" @click="openHelper(selected)">Открыть расчётный помощник</button>
        <button class="eng-secondary" type="button" @click="exportCard(selected)">JSON карточки</button>
      </div>
    </article>
    <section v-if="compared.length" class="eng-inset">
      <div class="eng-work-top"><h3>Сравнение моделей</h3><button class="eng-secondary eng-not-print" @click="compared=[]">Сбросить</button></div>
      <div class="eng-table-wrap"><table class="eng-table"><thead><tr><th>Параметр</th><th v-for="m in comparison" :key="m.model">{{m.model}}</th></tr></thead><tbody>
        <tr v-for="[key,label] in compareFields" :key="key"><th>{{label}}</th><td v-for="m in comparison" :key="m.model">{{m[key]||'Нет данных'}}</td></tr></tbody></table></div>
    </section>
    <div class="eng-helper-grid">
      <article class="eng-inset"><h3>MOS</h3><p>Сопротивление чувствительного слоя и рассеиваемая мощность в схеме делителя.</p><button class="eng-secondary" @click="$emit('calculate','sensor-mos')">Рассчитать</button></article>
      <article class="eng-inset"><h3>EC</h3><p>Расчёт сигнального тока и напряжения по заданной чувствительности.</p><button class="eng-secondary" @click="$emit('calculate','sensor-ec')">Рассчитать</button></article>
      <article class="eng-inset"><h3>NDIR и модули</h3><p>Энергопотребление по среднему и пиковому токам модуля.</p><button class="eng-secondary" @click="$emit('calculate','sensor-ndir')">Рассчитать</button></article>
    </div>
    <details class="eng-inset"><summary>Источники и ограничения данных</summary><p>{{data.scope}}. Сведения перенесены из предоставленной подборки, а не проверены заново. Для моделей без подтверждённых параметров не следует подставлять догадки. Графики расчётных помощников — теоретические, а не заводские градуировки.</p><ul><li v-for="(url,name) in data.primary_sources" :key="name"><a :href="safeURL(url)" target="_blank" rel="noopener noreferrer">{{sourceNames[name]||name}}</a></li></ul></details>
  </section>
</template>
<script setup>
import {computed,ref,watch} from 'vue'
import data from '~/utils/engineering/figaro-models.json'
import {normalizeSearch,safeURL,downloadCSV,downloadBlob} from '~/utils/engineering/client.mjs'
const emit=defineEmits(['calculate'])
const models=data.models
const search=ref(''),tech=ref(''),kind=ref(''),page=ref(1),selected=ref(null),compared=ref([])
const technologies=[...new Set(models.map(m=>m.tech))].sort(),kinds=[...new Set(models.map(m=>m.kind))].sort()
const filtered=computed(()=>models.filter(m=>(!tech.value||m.tech===tech.value)&&(!kind.value||m.kind===kind.value)&&normalizeSearch([m.model,m.target,m.tech,m.note,m.range,m.status].join(' ')).includes(normalizeSearch(search.value.trim()))))
const pages=computed(()=>Math.max(1,Math.ceil(filtered.value.length/15))),paged=computed(()=>filtered.value.slice((page.value-1)*15,page.value*15))
watch([search,tech,kind],()=>{page.value=1})
const comparison=computed(()=>compared.value.map(id=>models.find(m=>m.model===id)).filter(Boolean))
function toggle(id){if(compared.value.includes(id))compared.value=compared.value.filter(x=>x!==id);else if(compared.value.length<3)compared.value=[...compared.value,id]}
const compareFields=[['kind','Тип'],['tech','Технология'],['target','Целевые газы'],['range','Диапазон'],['power','Потребление'],['supply','Напряжение питания'],['warmup','Прогрев'],['dimensions','Габариты'],['response','Время отклика'],['env','Условия эксплуатации'],['interface','Интерфейс'],['accuracy','Точность'],['status','Статус сведений']]
function modelFields(m){return [...compareFields.map(([key,label])=>[label,m[key]||'Нет данных']),...Object.entries(m.spec||{})]}
function helper(m){if(m.tech.includes('MOS'))return 'sensor-mos';if(m.tech.includes('EC'))return 'sensor-ec';if(m.tech.includes('NDIR'))return 'sensor-ndir';return ''}
function openHelper(m){const id=helper(m);if(id)emit('calculate',id,id==='sensor-ec'&&Number.isFinite(m.slope)?{s:m.slope,tol:m.slope_tol}: {})}
function exportCard(m){downloadBlob(m.model.replace(/[^a-zA-Z0-9._-]/g,'-')+'.json',new Blob([JSON.stringify({verified_as_of:data.verified_as_of,model:m},null,2)],{type:'application/json;charset=utf-8'}))}
function exportList(){downloadCSV('figaro-models.csv',[['Модель',...compareFields.map(f=>f[1]),'Источник'],...filtered.value.map(m=>[m.model,...compareFields.map(([k])=>m[k]),m.source])])}
const sourceNames={industrial:'Промышленная безопасность',domestic:'Бытовые применения',air:'Качество воздуха',measure:'Измерительная техника',appliance:'Управление оборудованием',oxygen:'Кислородные датчики',hydrogen:'Водородные датчики',new:'Каталог FIGARO',demo:'Оценочные платы',tgs2602:'TGS2602 — Product Information (PDF)',fecs44:'FECS44 — Product Information (PDF)',cdm7162:'CDM7162 — Product Information (PDF)',tgs8410:'TGS8410',acetone:'TGS1820'}
</script>
