<template>
  <section class="eng-panel">
    <nav class="eng-subtabs eng-not-print" aria-label="Справочные материалы">
      <button v-for="tab in tabs" :key="tab.id" type="button" class="eng-secondary" :class="{active: initialTab===tab.id}" @click="$emit('navigate',tab.id)">{{tab.title}}</button>
    </nav>
    <template v-if="initialTab==='tables'">
      <h2>Физические константы</h2>
      <div class="eng-table-wrap"><table class="eng-table"><thead><tr><th>Константа</th><th>Обозначение</th><th>Значение</th><th>Единица</th></tr></thead><tbody><tr v-for="r in constants" :key="r[1]"><td v-for="(v,i) in r" :key="i">{{v}}</td></tr></tbody></table></div>
      <h2>Единицы измерения</h2>
      <div class="eng-table-wrap"><table class="eng-table"><thead><tr><th>Из</th><th>В</th><th>Коэффициент / преобразование</th></tr></thead><tbody><tr v-for="r in units" :key="r[0]"><td v-for="(v,i) in r" :key="i">{{v}}</td></tr></tbody></table></div>
      <h2>Свойства газов</h2>
      <p class="eng-muted">Справочные округлённые плотности при 0 °C и 101,325 кПа; фазовые переходы указаны при атмосферном давлении.</p>
      <div class="eng-table-wrap"><table class="eng-table"><thead><tr><th>Газ</th><th>Формула</th><th>Плотность, г/л</th><th>Кипение / сублимация, °C</th></tr></thead><tbody><tr v-for="r in gases" :key="r[1]"><td v-for="(v,i) in r" :key="i">{{v}}</td></tr></tbody></table></div>
      <p class="eng-muted">Для точных значений и других условий обращайтесь к первоисточникам.</p>
    </template>
    <template v-else-if="initialTab==='formulas'">
      <h2>Формулы и методики</h2>
      <label class="eng-label eng-search">Поиск по названию или формуле<input v-model="formulaQuery" type="search" /></label>
      <div class="eng-formulas">
        <article v-for="f in fixedFormulas.filter(f=>matches(f.join(' '),formulaQuery))" :key="f[0]" class="eng-inset"><h3>{{f[0]}}</h3><div class="eng-equation">{{f[1]}}</div><p>{{f[2]}}</p></article>
        <article v-for="t in formulaTools" :key="t.id" class="eng-inset"><h3>{{t.title}}</h3><p>{{t.method}}</p><button class="eng-secondary" type="button" @click="$emit('calculate',t.id)">Открыть калькулятор</button></article>
      </div>
      <p v-if="!formulaTools.length&&!fixedFormulas.some(f=>matches(f.join(' '),formulaQuery))">Ничего не найдено.</p>
    </template>
    <template v-else-if="initialTab==='substances'">
      <h2>Справочник химических веществ</h2>
      <label class="eng-label eng-search">Поиск по названию, формуле и CAS<input v-model="subQuery" type="search" placeholder="Например, CO2" /></label>
      <div class="eng-table-wrap"><table class="eng-table"><thead><tr><th>Вещество</th><th>Формула</th><th>CAS</th><th>M, г/моль</th><th>Расчёт</th></tr></thead><tbody><tr v-for="r in foundSubstances" :key="r[2]"><td v-for="(v,i) in r" :key="i">{{v}}</td><td><button class="eng-secondary" type="button" @click="$emit('calculate','concentration',{M:r[3]})">В конвертер</button></td></tr></tbody></table></div>
      <p v-if="!foundSubstances.length">Ничего не найдено.</p>
      <p class="eng-muted">Справочные округлённые молярные массы. Идентификацию и свойства сверяйте с <a href="https://webbook.nist.gov/chemistry/" target="_blank" rel="noopener noreferrer">NIST Chemistry WebBook</a> и <a href="https://pubchem.ncbi.nlm.nih.gov/" target="_blank" rel="noopener noreferrer">PubChem</a>.</p>
    </template>
    <template v-else>
      <h2>Периодическая система химических элементов</h2>
      <p>Выберите один или два элемента для сравнения. На узком экране таблицу можно прокручивать горизонтально.</p>
      <div class="eng-filters eng-not-print">
        <label class="eng-label">Элемент<input v-model="elementQuery" type="search" placeholder="Название, символ, Z" /></label>
        <label class="eng-label">Группа элементов<select v-model="elementClass"><option value="">Все группы</option><option v-for="(name,key) in classNames" :key="key" :value="key">{{name}}</option></select></label>
        <button type="button" class="eng-secondary" @click="picked=[]">Сбросить выбор</button>
      </div>
      <div class="eng-pt-scroll">
        <div class="eng-pt-grid">
          <button v-for="e in ptData" :key="e[0]" type="button" class="eng-element" :class="[e[8],{dim:!matchesElement(e),chosen:picked.includes(e[0])}]" :style="{gridRow:e[6],gridColumn:e[7]}" :aria-pressed="picked.includes(e[0])" :aria-label="e[0]+' '+e[2]+' '+e[1]" :title="e[2]" @click="pick(e[0])">
            <small>{{e[0]}}</small><strong>{{e[1]}}</strong><small>{{e[3]}}</small>
          </button>
        </div>
      </div>
      <div class="eng-legend"><span v-for="(name,key) in classNames" :key="key"><i class="eng-element" :class="key"></i>{{name}}</span></div>
      <div v-if="picked.length" class="eng-compare-grid">
        <article v-for="z in picked" :key="z" class="eng-inset"><h3>{{ptData[z-1][2]}} · {{ptData[z-1][1]}}</h3><dl class="eng-spec"><dt>Атомный номер</dt><dd>{{z}}</dd><dt>Атомная масса (справочная)</dt><dd>{{ptData[z-1][3]}}</dd><dt>Период / группа</dt><dd>{{ptData[z-1][4]}} / {{ptData[z-1][5]||'f-блок'}}</dd><dt>Класс</dt><dd>{{classNames[ptData[z-1][8]]}}</dd></dl><button class="eng-secondary" @click="formula+=ptData[z-1][1]">Добавить в формулу</button></article>
      </div>
      <form class="eng-inset" @submit.prevent="calcMass">
        <h3>Молярная масса по формуле</h3>
        <label class="eng-label">Химическая формула<input v-model="formula" spellcheck="false" placeholder="CuSO4·5H2O" /></label>
        <button type="submit" class="eng-primary">Рассчитать</button>
        <p v-if="massError" class="eng-error">{{massError}}</p>
        <div v-if="molar" class="eng-result"><p><strong>M = {{molar.mass.toLocaleString('ru-RU',{maximumFractionDigits:6})}} г/моль</strong></p><p>{{Object.entries(molar.counts).map(([k,v])=>k+' × '+v).join(', ')}}</p></div>
      </form>
      <p class="eng-muted">Атомные массы округлены. Для элементов без стандартной атомной массы в исходной таблице указано ориентировочное массовое число. Для точных расчётов требуется проверка по IUPAC/CIAAW.</p>
    </template>
  </section>
</template>
<script setup>
import {computed,ref,watch} from 'vue'
import {calculators,substances,ptData,resolveFormula} from '~/utils/engineering/calculators.mjs'
import {normalizeSearch} from '~/utils/engineering/client.mjs'
defineProps({initialTab:{type:String,default:'tables'}})
defineEmits(['navigate','calculate'])
const tabs=[{id:'tables',title:'Таблицы'},{id:'formulas',title:'Формулы'},{id:'substances',title:'Вещества'},{id:'periodic',title:'Таблица Менделеева'}]
const constants=[['Число Авогадро','Nₐ','6,02214076 × 10²³','моль⁻¹'],['Газовая постоянная','R','8,314462618','Дж/(моль·К)'],['Постоянная Больцмана','k','1,380649 × 10⁻²³','Дж/К'],['Постоянная Планка','h','6,62607015 × 10⁻³⁴','Дж·с'],['Скорость света','c','299 792 458','м/с']]
const units=[['атмосфера','Па','101 325'],['мм рт. ст.','Па','≈133,322'],['бар','Па','100 000'],['кПа','Па','1 000'],['°C','K','T[K] = t[°C] + 273,15'],['литр','м³','0,001']]
const gases=[['Кислород','O₂','1,429','−183'],['Азот','N₂','1,251','−196'],['Водород','H₂','0,090','−253'],['Углекислый газ','CO₂','1,977','−78,5 (сублимация)'],['Метан','CH₄','0,717','−162']]
const fixedFormulas=[
 ['Массовая концентрация','C = m / V','m — масса вещества, V — объём раствора.'],
 ['Закон Бойля — Мариотта','P₁V₁ = P₂V₂','Изотермический процесс, T = const.'],
 ['Закон Гей-Люссака','V₁/T₁ = V₂/T₂','Изобарный процесс, P = const; температура в кельвинах.'],
 ['Уравнение Менделеева — Клапейрона','PV = nRT','Уравнение состояния идеального газа.'],
 ['Модуль относительной погрешности','|δ| = |Δ| / |X| × 100%','Δ — абсолютная погрешность, X — ненулевое опорное значение.']
]
const formulaQuery=ref(''),subQuery=ref('')
function matches(hay,q){return normalizeSearch(hay).includes(normalizeSearch(q.trim()))}
const formulaTools=computed(()=>calculators.filter(t=>matches(t.title+' '+t.method,formulaQuery.value)))
const foundSubstances=computed(()=>substances.filter(r=>matches(r.join(' '),subQuery.value)))
const classNames={noble:'Благородные газы',halogen:'Галогены',alkali:'Щелочные металлы',earth:'Щёлочноземельные',transition:'Переходные металлы',post:'Постпереходные',metalloid:'Металлоиды',nonmetal:'Неметаллы',lanth:'Лантаноиды',actin:'Актиноиды'}
const elementQuery=ref(''),elementClass=ref(''),picked=ref([]),formula=ref('CuSO4·5H2O'),molar=ref(null),massError=ref('')
function matchesElement(e){return (!elementClass.value||e[8]===elementClass.value)&&matches(e.slice(0,3).join(' '),elementQuery.value)}
function pick(z){picked.value=picked.value.includes(z)?picked.value.filter(x=>x!==z):[...picked.value.slice(-1),z]}
watch(formula,()=>{molar.value=null;massError.value=''})
function calcMass(){try{const result=resolveFormula(formula.value);if(!Object.keys(result.counts).length)throw Error('Формула пуста');molar.value=result;massError.value=''}catch(e){molar.value=null;massError.value=e.message}}
</script>
