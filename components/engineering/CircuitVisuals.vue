<template>
  <div v-if="diagram || available" class="circuit-visuals">
    <section v-if="diagram" class="eng-panel">
      <div class="visual-title"><h3>{{ functional ? 'Функциональная схема' : 'Электрическая схема' }}</h3>
        <a class="eng-secondary eng-not-print" :href="diagramURL" :download="diagram+'.svg'">Скачать SVG</a>
      </div>
      <figure class="scheme-wrap">
        <img :src="diagramURL" :alt="'Схема: '+tool.title" loading="lazy" />
      </figure>
      <p class="eng-muted">{{diagram==='wire'?'Эквивалент двухпроводной линии, а не схема подключения трёхфазного щита.':'Типовая идеализированная топология. Питание, защиту, нагрузки и номиналы проверяют отдельно по условиям проекта.'}}</p>
    </section>
    <section v-if="available" class="eng-panel">
      <h3>Амплитудно-частотная и фазочастотная характеристики</h3>
      <p class="eng-muted">Линейная идеализированная модель по параметрам калькулятора, без паразитных элементов и частотных ограничений реальных компонентов.</p>
      <div class="eng-fields eng-not-print">
        <label class="eng-label">От, Гц<input v-model="min" type="text" inputmode="decimal" /></label>
        <label class="eng-label">До, Гц<input v-model="max" type="text" inputmode="decimal" /></label>
      </div>
      <div class="eng-actions eng-not-print">
        <button type="button" class="eng-secondary" @click="autoRange">Авто диапазон</button>
        <button type="button" class="eng-primary" @click="build">Построить АЧХ / ФЧХ</button>
        <button type="button" class="eng-secondary" :disabled="!chart" @click="csv">CSV</button>
        <button type="button" class="eng-secondary" :disabled="!chart" @click="svg">SVG</button>
      </div>
      <p v-if="error" class="eng-error" role="alert">{{error}}</p>
      <p v-if="!chart&&!error" class="eng-muted">Нажмите «Построить АЧХ / ФЧХ», чтобы обновить характеристики.</p>
      <template v-if="chart">
        <p>{{chart.reference}} · Характерная частота: <strong>{{fmt(chart.center)}} Гц</strong></p>
        <div class="frequency-chart">
          <svg ref="plot" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 760 440" role="img" aria-label="Логарифмические АЧХ и ФЧХ" font-family="sans-serif" font-size="12">
            <rect width="760" height="440" fill="#fffdf7"/>
            <text x="74" y="20" font-size="15" font-weight="600" fill="#174c3d">АЧХ, {{chart.unit}}</text>
            <text x="74" y="232" font-size="15" font-weight="600" fill="#9b652e">ФЧХ, °</text>
            <g stroke="#d9d4c8" stroke-width="1">
              <line v-for="tick in chart.xticks" :key="tick.x" :x1="tick.x" :x2="tick.x" y1="34" y2="386"/>
              <line v-for="tick in chart.dbticks" :key="'a'+tick.y" x1="74" x2="730" :y1="tick.y" :y2="tick.y"/>
              <line v-for="tick in chart.phticks" :key="'p'+tick.y" x1="74" x2="730" :y1="tick.y" :y2="tick.y"/>
            </g>
            <g fill="#4a514b">
              <text v-for="tick in chart.dbticks" :key="'a'+tick.y" x="65" :y="tick.y+4" text-anchor="end">{{tick.label}}</text>
              <text v-for="tick in chart.phticks" :key="'p'+tick.y" x="65" :y="tick.y+4" text-anchor="end">{{tick.label}}</text>
              <text v-for="tick in chart.xticks" :key="tick.x" :x="tick.x" y="407" text-anchor="middle">{{tick.label}}</text>
            </g>
            <path d="M74 34V194H730 M74 245V386H730" fill="none" stroke="#958d7a"/>
            <line v-if="chart.centerX!==null" :x1="chart.centerX" :x2="chart.centerX" y1="34" y2="386" stroke="#a18a55" stroke-dasharray="4 4"/>
            <path :d="chart.ampPath" fill="none" stroke="#17624d" stroke-width="2.3" stroke-linejoin="round"/>
            <path :d="chart.phasePath" fill="none" stroke="#ac7132" stroke-width="2.3" stroke-linejoin="round"/>
            <text x="402" y="429" fill="#4a514b" text-anchor="middle">Частота, Гц (логарифмическая шкала)</text>
          </svg>
        </div>
        <p v-if="chart.hasZero" class="eng-muted">В идеале в точке режекции модуль равен нулю (−∞ дБ), фаза не определена. На графике ноль показан по нижней границе шкалы; разрыв фазы не соединён.</p>
        <p v-else class="eng-muted">Фаза показана непрерывно в принятой ветви — углы, отличающиеся на 360°, эквивалентны.</p>
      </template>
    </section>
  </div>
</template>
<script setup>
import {computed,ref,watch} from 'vue'
import {frequencyIds,frequencyRange,sampleFrequency} from '~/utils/engineering/frequency.mjs'
import {downloadCSV,downloadBlob} from '~/utils/engineering/client.mjs'

const props=defineProps({tool:{type:Object,required:true},values:{type:Object,required:true}})
const diagramNames=new Set(['inv','noninv','buffer','sum','diff','tia','integrator','differ','lp1','hp1','sk-lp','sk-hp','bp','notch','inamp','mos-low','mos-high','mos-gate','wire','rc-lp','divider'])
const diagram=computed(()=>{
  const id=props.tool.id==='extra-20'?'rc-lp':props.tool.id==='extra-19'?'divider':props.tool.diagram
  return diagramNames.has(id)?id:''
})
const diagramURL=computed(()=>'/images/engineering/'+diagram.value+'.svg')
const functional=computed(()=>['bp','inamp','mos-low','mos-high','mos-gate','wire'].includes(diagram.value))
const available=computed(()=>frequencyIds.has(props.tool.id))
const min=ref(''),max=ref(''),error=ref(''),chart=ref(null),plot=ref(null)
const fmt=x=>Number(x.toPrecision(4)).toLocaleString('ru-RU',{maximumSignificantDigits:4})
function autoRange(){
  if(!available.value)return
  try{const [a,b]=frequencyRange(props.tool.id,props.values);min.value=String(a);max.value=String(b);build()}
  catch(e){chart.value=null;error.value=e.message}
}
function limits(values,step,minSpan){
  let low=Math.floor(Math.min(...values)/step)*step,high=Math.ceil(Math.max(...values)/step)*step
  if(high-low<minSpan){low-=step;high+=step}
  return [low,high]
}
function build(){
  chart.value=null;error.value=''
  try{
    const c=sampleFrequency(props.tool.id,props.values,min.value,max.value)
    const hasZero=c.points.some(p=>p.db===null)
    const finiteDb=c.points.filter(p=>p.db!==null).map(p=>p.db)
    let [dl,dh]=limits(finiteDb.length?finiteDb:[-160],10,20)
    if(hasZero)dl=Math.min(dl-10,-160)
    const phase=c.points.filter(p=>p.phase!==null).map(p=>p.phase)
    const [pl,ph]=limits(phase.length?phase:[0],45,90)
    const a=Math.log10(c.min),b=Math.log10(c.max)
    const X=f=>74+(Math.log10(f)-a)/(b-a)*656
    const Y=(v,l,h,top,bottom)=>bottom-(v-l)/(h-l)*(bottom-top)
    function path(key,l,h,top,bottom,floor){
      let fresh=true,segments=[]
      for(const p of c.points){
        const raw=p[key],v=raw===null?floor:raw
        if(v===null){fresh=true;continue}
        segments.push((fresh?'M':'L')+X(p.f).toFixed(2)+' '+Y(v,l,h,top,bottom).toFixed(2))
        fresh=false
      }
      return segments.join(' ')
    }
    function ticks(l,h,t,bot){return Array.from({length:5},(_,i)=>({y:Y(l+(h-l)*i/4,l,h,t,bot),label:fmt(l+(h-l)*i/4)}))}
    const xticks=Array.from({length:5},(_,i)=>{const f=10**(a+(b-a)*i/4);return {x:74+656*i/4,label:fmt(f)}})
    chart.value={...c,hasZero,xticks,dbticks:ticks(dl,dh,34,194),phticks:ticks(pl,ph,245,386),ampPath:path('db',dl,dh,34,194,dl),phasePath:path('phase',pl,ph,245,386,null),centerX:c.center>=c.min&&c.center<=c.max?X(c.center):null}
  }catch(e){error.value=e.message}
}
watch(()=>props.tool.id,autoRange,{immediate:true})
watch(()=>props.values,()=>{chart.value=null;error.value=''},{deep:true})
watch([min,max],()=>{chart.value=null;error.value=''},{flush:'sync'})
function csv(){if(chart.value)downloadCSV(props.tool.id+'-frequency.csv',[['Частота, Гц','Модуль передачи',chart.value.unit,'Фаза, °'],...chart.value.points.map(p=>[p.f,p.mag,p.db===null?'−∞':p.db,p.phase??'Не определена'])])}
function svg(){if(plot.value)downloadBlob(props.tool.id+'-frequency.svg',new Blob([new XMLSerializer().serializeToString(plot.value)],{type:'image/svg+xml;charset=utf-8'}))}
</script>
<style scoped>
.circuit-visuals{display:grid;gap:16px;min-width:0}
.visual-title{display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap}
.visual-title h3{margin:0}
.scheme-wrap{margin:12px 0;overflow:auto;border:1px solid var(--eng-line);border-radius:4px;background:#fffdf7}
.scheme-wrap img{display:block;width:100%;height:auto;min-width:520px}
.frequency-chart{overflow:auto;border:1px solid var(--eng-line);border-radius:4px;margin:12px 0;background:#fffdf7}
.frequency-chart svg{display:block;width:100%;height:auto;min-width:540px}
@media print{.scheme-wrap img,.frequency-chart svg{min-width:0}}
</style>
