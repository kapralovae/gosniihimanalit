<template>
  <section class="eng-lab">
    <aside class="eng-panel eng-catalog eng-not-print">
      <h2>Калькуляторы</h2>
      <label class="eng-label">Поиск<input v-model="query" type="search" placeholder="Название, формула, методика" /></label>
      <label class="eng-label">Направление<select v-model="category"><option value="">Все направления</option><option v-for="group in categories" :key="group">{{ group }}</option></select></label>
      <label class="eng-check"><input v-model="onlyFavorites" type="checkbox" /> Только избранные</label>
      <p class="eng-muted" aria-live="polite">Найдено: {{ filtered.length }} из {{ calculators.length }}</p>
      <div class="eng-tool-list">
        <button v-for="t in filtered" :key="t.id" type="button" class="eng-tool" :class="{active: selected.id === t.id}" @click="choose(t.id)">
          <span>{{ t.title }}</span><span v-if="favorites.includes(t.id)" aria-label="В избранном">★</span>
        </button>
        <p v-if="!filtered.length" class="eng-muted">Ничего не найдено.</p>
      </div>
    </aside>
    <div class="eng-work">
      <section class="eng-panel">
        <div class="eng-work-top">
          <div><p class="eng-muted">{{ selected.group }}</p><h2>{{ selected.title }}</h2><p>{{ selected.desc }}</p></div>
          <button type="button" class="eng-secondary eng-not-print" :aria-pressed="favorites.includes(selected.id)" @click="toggleFavorite">{{ favorites.includes(selected.id) ? '★ В избранном' : '☆ В избранное' }}</button>
        </div>
        <form @submit.prevent="calculate">
          <div class="eng-fields">
            <label v-for="field in selected.fields" :key="selected.id+'-'+field.key" class="eng-label" :class="{'eng-full': field.area}">
              <span>{{field.label}}<template v-if="field.unit">, {{field.unit}}</template></span>
              <select v-if="field.options" v-model="values[field.key]"><option v-for="option in field.options" :key="option[0]" :value="String(option[0])">{{option[1]}}</option></select>
              <textarea v-else-if="field.area" v-model="values[field.key]" rows="3" spellcheck="false" />
              <input v-else v-model="values[field.key]" type="text" inputmode="decimal" autocomplete="off" />
            </label>
          </div>
          <div class="eng-actions eng-not-print">
            <button type="submit" class="eng-primary">Рассчитать</button>
            <button type="button" class="eng-secondary" @click="reset">Сбросить</button>
          </div>
        </form>
        <p v-if="error" class="eng-error" role="alert">{{error}}</p>
        <div v-else-if="rows" class="eng-result" aria-live="polite">
          <h3>Результат расчёта</h3>
          <dl><template v-for="(row,index) in rows" :key="index"><dt>{{row[0]}}</dt><dd>{{row[1]}}</dd></template></dl>
          <div class="eng-actions eng-not-print"><button class="eng-secondary" type="button" @click="copyResult">Копировать</button><button class="eng-secondary" type="button" @click="exportCSV">CSV</button><button class="eng-secondary" type="button" @click="printResult">Печать / PDF</button></div>
          <p v-if="status" class="eng-muted" role="status">{{status}}</p>
        </div>
        <p v-else class="eng-muted" aria-live="polite">Введите данные и нажмите «Рассчитать».</p>
        <h3>Методика и ограничения</h3><p class="eng-method">{{selected.method}}</p><p v-if="selected.extra" class="eng-muted">{{selected.extra}}</p>
      </section>
      <CircuitVisuals :key="selected.id" :tool="selected" :values="values" />
      <section v-if="numericFields.length && rows && numericOutputs.length" class="eng-panel eng-not-print">
        <details @toggle="graphOpen = $event.target.open">
          <summary>График зависимости результата</summary>
          <div v-if="graphOpen" class="eng-graph">
            <p class="eng-muted">Изменяется один входной параметр, остальные остаются постоянными.</p>
            <div class="eng-fields">
              <label class="eng-label">Параметр X<select v-model="graphInput"><option v-for="field in numericFields" :key="field.key" :value="field.key">{{field.label}} {{field.unit}}</option></select></label>
              <label class="eng-label">Результат Y<select v-model="graphOutput"><option v-for="o in numericOutputs" :key="o.index" :value="o.index">{{o.label}}</option></select></label>
              <label class="eng-label">От<input v-model="graphMin" inputmode="decimal" /></label>
              <label class="eng-label">До<input v-model="graphMax" inputmode="decimal" /></label>
            </div>
            <button type="button" class="eng-secondary" @click="buildGraph">Построить график</button>
            <p v-if="graphError" class="eng-error">{{graphError}}</p>
            <div v-if="chart" class="eng-chart">
              <p>{{ chart.label }} · X: {{ chart.xLabel }}</p>
              <svg viewBox="0 0 640 240" role="img" :aria-label="'График '+chart.label">
                <path d="M75 15V202H615" fill="none" stroke="#958d7a"/>
                <g v-for="tick in chart.ticks" :key="tick.y"><line x1="75" x2="615" :y1="tick.y" :y2="tick.y" stroke="#ded7c9"/><text x="68" :y="tick.y+4" text-anchor="end">{{tick.label}}</text></g>
                <polyline :points="chart.points" fill="none" stroke="#17624d" stroke-width="2.5"/>
                <text x="75" y="225" text-anchor="middle">{{chart.min}}</text><text x="615" y="225" text-anchor="end">{{chart.max}}</text>
              </svg>
            </div>
          </div>
        </details>
      </section>
    </div>
  </section>
</template>
<script setup>
import {computed,ref,watch,onMounted} from 'vue'
import CircuitVisuals from './CircuitVisuals.vue'
import {calculators,categories,defaults,runCalculation} from '~/utils/engineering/calculators.mjs'
import {downloadCSV,readLocal,writeLocal} from '~/utils/engineering/client.mjs'
const props=defineProps({toolId:{type:String,default:''},prefill:{type:Object,default:()=>({})}})
const emit=defineEmits(['select'])
const query=ref(''),category=ref(''),onlyFavorites=ref(false),favorites=ref([])
const selected=computed(()=>calculators.find(t=>t.id===props.toolId)||calculators[0])
const filtered=computed(()=>calculators.filter(t=>(!category.value||t.group===category.value)&&(!onlyFavorites.value||favorites.value.includes(t.id))&&[t.title,t.desc,t.method,t.group].join(' ').toLocaleLowerCase('ru').includes(query.value.trim().toLocaleLowerCase('ru'))))
const values=ref({}),rows=ref(null),error=ref(''),status=ref('')
const graphOpen=ref(false),graphInput=ref(''),graphOutput=ref(0),graphMin=ref(''),graphMax=ref(''),chart=ref(null),graphError=ref('')
const numericFields=computed(()=>selected.value.fields.filter(f=>!f.area&&!f.options))
// Only scalar outputs; reject compound results such as intervals, strings and expressions.
function scalar(value){
  if(typeof value==='number') return Number.isFinite(value)?value:null
  const s=String(value).trim().replace(/[\u00a0\u202f ](?=\d{3}(?:\D|$))/g,'').replace(',','.')
  const m=s.match(/^([+-]?(?:\d+(?:\.\d+)?|\.\d+)(?:e[+-]?\d+)?)(?:\s*[^\d±…=<>;]+)?$/i)
  return m&&Number.isFinite(Number(m[1]))?Number(m[1]):null
}
const numericOutputs=computed(()=> (rows.value||[]).map((r,index)=>({index,label:r[0],value:scalar(r[1])})).filter(o=>o.value!==null))
function reset(){values.value={...defaults(selected.value),...Object.fromEntries(Object.entries(props.prefill).filter(([k])=>selected.value.fields.some(f=>f.key===k)))};rows.value=null;error.value='';status.value='';chart.value=null;graphError.value='';graphInput.value=numericFields.value[0]?.key||'';setRange()}
function choose(id){emit('select',id)}
function calculate(){try{rows.value=runCalculation(selected.value,values.value);error.value='';status.value='';graphOutput.value=numericOutputs.value[0]?.index??0;chart.value=null;graphError.value=''}catch(e){rows.value=null;error.value=e.message}}
watch(()=>[props.toolId,props.prefill],reset,{immediate:true,deep:true})
watch(values,()=>{rows.value=null;error.value='';status.value='';chart.value=null},{deep:true,flush:'sync'})
watch(graphInput,setRange)
watch([graphInput,graphOutput,graphMin,graphMax],()=>{chart.value=null;graphError.value=''})
function setRange(){const n=Number(String(values.value[graphInput.value]??0).replace(',','.'));graphMin.value=String(n===0?0:Math.min(n*.5,n*1.5));graphMax.value=String(n===0?1:Math.max(n*.5,n*1.5))}
onMounted(()=>{const stored=readLocal('hima-engineering-favorites',[]);favorites.value=Array.isArray(stored)?stored.filter(x=>calculators.some(t=>t.id===x)):[]})
function toggleFavorite(){const id=selected.value.id;favorites.value=favorites.value.includes(id)?favorites.value.filter(x=>x!==id):[...favorites.value,id];writeLocal('hima-engineering-favorites',favorites.value)}
function report(){return [['Калькулятор',selected.value.title],['Исходные данные',''],...selected.value.fields.map(f=>[f.label+(f.unit?', '+f.unit:''),f.options?.find(o=>String(o[0])===values.value[f.key])?.[1]??values.value[f.key]]),['Результаты',''],...(rows.value||[]),['Методика',selected.value.method],['Примечание','Предварительный инженерный расчёт']]}
async function copyResult(){try{await navigator.clipboard.writeText(report().map(r=>r.join(': ')).join('\n'));status.value='Результат скопирован.'}catch{status.value='Не удалось скопировать. Используйте экспорт CSV.'}}
function exportCSV(){downloadCSV(selected.value.id+'-result.csv',report())}
function printResult(){window.print()}
function buildGraph(){
  chart.value=null;graphError.value=''
  const min=Number(String(graphMin.value).replace(',','.')),max=Number(String(graphMax.value).replace(',','.'))
  if(!String(graphMin.value).trim()||!String(graphMax.value).trim()||!Number.isFinite(min)||!Number.isFinite(max)||min>=max){graphError.value='Задайте конечные границы: от < до.';return}
  const out=numericOutputs.value.find(o=>o.index===graphOutput.value),field=numericFields.value.find(f=>f.key===graphInput.value)
  if(!out||!field)return
  try{
    const points=Array.from({length:61},(_,i)=>{const x=min+(max-min)*i/60;const r=runCalculation(selected.value,{...values.value,[field.key]:x})[out.index];const y=r?.[0]===out.label?scalar(r[1]):null;if(y===null)throw Error('На выбранном интервале результат не является числом.');return [x,y]})
    let low=Math.min(...points.map(p=>p[1])),high=Math.max(...points.map(p=>p[1]))
    if(low===high){const delta=Math.abs(low)*.1||1;low-=delta;high+=delta}
    const n=x=>Number(x.toPrecision(4)).toLocaleString('ru-RU',{maximumSignificantDigits:4})
    chart.value={label:out.label,xLabel:field.label,min:n(min),max:n(max),points:points.map(([x,y])=>[75+(x-min)/(max-min)*540,202-(y-low)/(high-low)*187].join(',')).join(' '),ticks:Array.from({length:5},(_,i)=>({y:202-i*187/4,label:n(low+(high-low)*i/4)}))}
  }catch(e){graphError.value='График не построен: '+e.message}
}
</script>
