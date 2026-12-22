<template>
  <section class="eng-panel">
    <h2>Мировые производители газовых датчиков</h2>
    <p>Справочный реестр: {{entries.length}} организаций, {{countries.length}} стран. В исходной подборке также представлены поставщики, интеграторы и исследовательские центры, поэтому не все записи являются изготовителями сенсорных элементов.</p>
    <div class="eng-filters eng-not-print">
      <label class="eng-label">Поиск<input v-model="query" type="search" placeholder="Компания, газ, технология" /></label>
      <label class="eng-label">Страна<select v-model="country"><option value="">Все страны</option><option v-for="c in countries" :key="c">{{c}}</option></select></label>
      <label class="eng-label">Технология<select v-model="technology"><option value="">Все технологии</option><option v-for="t in technologies" :key="t">{{t}}</option></select></label>
      <label class="eng-label">Группа / принадлежность<input v-model="group" type="search" placeholder="Например, Honeywell" /></label>
      <div class="eng-actions"><button class="eng-secondary" @click="clear">Сбросить</button><button class="eng-secondary" @click="exportCSV">CSV</button><button class="eng-secondary" @click="exportJSON">JSON</button></div>
    </div>
    <p class="eng-muted" aria-live="polite">Найдено: {{filtered.length}} / {{entries.length}}</p>
    <div class="eng-table-wrap"><table class="eng-table eng-manufacturers-table"><thead><tr><th><button class="eng-link-button" @click="sortBy('name')">Организация {{sort==='name'?(ascending?'↑':'↓'):''}}</button></th><th><button class="eng-link-button" @click="sortBy('country')">Страна {{sort==='country'?(ascending?'↑':'↓'):''}}</button></th><th>Технология</th><th>Газы</th><th>Группа / принадлежность</th><th>Сайт</th></tr></thead><tbody>
      <tr v-for="m in paged" :key="m.id"><td><strong>{{m.name}}</strong></td><td>{{m.country}}</td><td>{{m.technology}}</td><td>{{m.gases}}</td><td>{{m.group}}</td><td><a v-if="safeURL(m.url)" :href="safeURL(m.url)" target="_blank" rel="noopener noreferrer">Сайт ↗</a><span v-else>Нет ссылки</span></td></tr>
    </tbody></table></div>
    <p v-if="!filtered.length">Ничего не найдено.</p>
    <div v-if="pages>1" class="eng-pagination eng-not-print"><button class="eng-secondary" :disabled="page===1" @click="page--">Назад</button><span>{{page}} / {{pages}}</span><button class="eng-secondary" :disabled="page===pages" @click="page++">Далее</button></div>
    <p class="eng-muted">Источник: {{data.source_file}}. Дата импорта по исходным данным: {{data.imported_date}}. Фильтр технологий построен по ключевым словам исходного описания; одна организация может относиться к нескольким группам. Актуальность сайтов, перечней продукции и ролей компаний необходимо подтверждать отдельно.</p>
  </section>
</template>
<script setup>
import {computed,ref,watch} from 'vue'
import data from '~/utils/engineering/manufacturers.json'
import {normalizeSearch,safeURL,downloadCSV,downloadBlob} from '~/utils/engineering/client.mjs'
const entries=data.entries
const query=ref(''),country=ref(''),technology=ref(''),group=ref(''),page=ref(1),sort=ref('name'),ascending=ref(true)
const distinct=k=>[...new Set(entries.map(m=>m[k]).filter(Boolean))].sort((a,b)=>a.localeCompare(b,'ru'))
const countries=distinct('country')
// Text-based filter only, not a verified classification of company capabilities.
const technologyPatterns={
 'Электрохимические (EC)': /электрохими|топливн|\bEC\b|\bMECS\b/iu,
 'ИК / NDIR': /\bNDIR\b|\bIR\b|ИК/iu,
 'MOS / MOx / полупроводниковые': /\bMOS\b|\bMOx\b|полупроводник/iu,
 'Каталитические': /каталит|пеллистор|pellistor|\bCAT\b|\bТКС\b/iu,
 'PID / фотоионизация': /\bPID\b|фотоионизац/iu,
 'Лазерные / спектроскопия': /лазер|\bTDLAS\b|Raman/iu,
 'MEMS': /\bMEMS\b/iu,
 'Фотоакустические': /фотоакуст|\bPAS\b/iu,
 'Теплопроводностные': /теплопровод|\bTCD\b/iu,
 'Твёрдоэлектролитные / циркониевые': /тв[её]рдоэлектролит|циркониев/iu,
 'Оптические': /оптич|оптик/iu
}
const technologies=[...Object.keys(technologyPatterns),'Другие / не указано']
function hasTechnology(m){if(!technology.value)return true;const pattern=technologyPatterns[technology.value];return pattern?pattern.test(m.technology||''):!Object.values(technologyPatterns).some(p=>p.test(m.technology||''))}

const filtered=computed(()=>entries.filter(m=>(!country.value||m.country===country.value)&&hasTechnology(m)&&normalizeSearch(m.group).includes(normalizeSearch(group.value.trim()))&&normalizeSearch([m.name,m.country,m.technology,m.gases,m.group].join(' ')).includes(normalizeSearch(query.value.trim()))).sort((a,b)=>String(a[sort.value]).localeCompare(String(b[sort.value]),'ru')*(ascending.value?1:-1)))
const pages=computed(()=>Math.max(1,Math.ceil(filtered.value.length/20))),paged=computed(()=>filtered.value.slice((page.value-1)*20,page.value*20))
watch([query,country,technology,group,sort,ascending],()=>{page.value=1})
function sortBy(k){if(sort.value===k)ascending.value=!ascending.value;else{sort.value=k;ascending.value=true}}
function clear(){query.value='';country.value='';technology.value='';group.value='';page.value=1}
function exportCSV(){downloadCSV('gas-sensor-manufacturers.csv',[['Компания','Страна','Технология','Газы','Группа / принадлежность','URL'],...filtered.value.map(m=>[m.name,m.country,m.technology,m.gases,m.group,m.url])])}
function exportJSON(){downloadBlob('gas-sensor-manufacturers.json',new Blob([JSON.stringify({...data,entries:filtered.value},null,2)],{type:'application/json;charset=utf-8'}))}
</script>
