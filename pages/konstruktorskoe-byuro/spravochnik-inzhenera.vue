<template>
  <div class="engineering-page">
    <div class="eng-container">
      <nav class="eng-breadcrumb" aria-label="Хлебные крошки">
        <NuxtLink to="/">Главная</NuxtLink><span>/</span>
        <NuxtLink to="/konstruktorskoe-byuro">Конструкторское бюро</NuxtLink><span>/</span>
        <span>Инженерная лаборатория</span>
      </nav>
      <header class="eng-header">
        <div>
          <h1>Инженерная лаборатория ЦРТСХК</h1>
          <p>Расчёты, справочные материалы и сведения о газовых датчиках для инженеров и разработчиков.</p>
        </div>
      </header>
      <nav class="eng-tabs" aria-label="Разделы инженерной лаборатории">
        <NuxtLink v-for="tab in tabs" :key="tab.id" :to="tab.to" :class="{active: section === tab.id}" :aria-current="section === tab.id ? 'page' : undefined">{{ tab.title }}</NuxtLink>
      </nav>
      <div v-if="section === 'overview'" class="eng-overview">
        <NuxtLink v-for="tab in tabs.slice(1)" :key="tab.id" :to="tab.to" class="eng-overview-card">
          <h2>{{ tab.title }}</h2><p>{{ tab.description }}</p><span>Перейти в раздел →</span>
        </NuxtLink>
      </div>
      <CalculatorLab v-else-if="section === 'calculators'" :tool-id="toolId" :prefill="prefill" @select="selectCalc" />
      <EngineeringReference v-else-if="section === 'reference'" :initial-tab="referenceTab" @navigate="navigateReference" @calculate="selectCalc" />
      <SensorCatalog v-else-if="section === 'sensors'" @calculate="selectCalc" />
      <ManufacturerRegistry v-else-if="section === 'manufacturers'" />
      <p class="eng-footer-note">Справочные данные и расчётные модели предназначены для предварительной инженерной оценки. Для проектирования, поверки и обеспечения безопасности используйте действующую нормативную документацию и первичные спецификации.</p>
    </div>
  </div>
</template>

<script setup>
import { computed, defineAsyncComponent } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import '~/assets/css/engineering.css'

const CalculatorLab = defineAsyncComponent(() => import('~/components/engineering/CalculatorLab.vue'))
const EngineeringReference = defineAsyncComponent(() => import('~/components/engineering/EngineeringReference.vue'))
const SensorCatalog = defineAsyncComponent(() => import('~/components/engineering/SensorCatalog.vue'))
const ManufacturerRegistry = defineAsyncComponent(() => import('~/components/engineering/ManufacturerRegistry.vue'))

const route = useRoute()
const router = useRouter()
const path = '/konstruktorskoe-byuro/spravochnik-inzhenera'
const makeLink = (tab) => ({ path, query: tab ? { tab } : {} })
const tabs = [
  {id:'overview', title:'Обзор', to:makeLink()},
  {id:'calculators', title:'Калькуляторы', to:makeLink('calculators'), description:'Химия, газодинамика, электроника, метрология, конструирование, энергетика и коррозия.'},
  {id:'reference', title:'Справочник', to:makeLink('tables'), description:'Физические константы, единицы, формулы, химические вещества и периодическая система.'},
  {id:'sensors', title:'Газовые датчики', to:makeLink('sensors'), description:'Каталог FIGARO, характеристики, сравнение моделей и расчётные помощники.'},
  {id:'manufacturers', title:'Производители', to:makeLink('manufacturers'), description:'Справочный реестр мировых компаний с поиском по странам и технологиям.'}
]
const section = computed(() => ['tables','formulas','substances','periodic','reference'].includes(route.query.tab) ? 'reference' : ['calculators','sensors','manufacturers'].includes(route.query.tab) ? route.query.tab : 'overview')
const toolId = computed(() => typeof route.query.tool === 'string' ? route.query.tool : '')
const referenceTab = computed(() => ['formulas','substances','periodic'].includes(route.query.tab) ? route.query.tab : 'tables')
const prefill = computed(() => {
  const values = {}
  for(const key of ['M','s','tol']) {
    const raw = route.query[key]
    if(typeof raw === 'string' && raw.trim() && Number.isFinite(Number(raw))) values[key]=raw
  }
  return values
})
function selectCalc(id, values={}) {
  const query = {tab:'calculators', tool:id}
  for(const key of ['M','s','tol']) if(values[key] != null) query[key]=String(values[key])
  return router.push({path, query})
}
function navigateReference(tab){return router.push(makeLink(tab))}
useHead({
  title: 'Инженерная лаборатория ЦРТСХК — ГосНИИхиманалит',
  meta:[{name:'description',content:'Инженерные калькуляторы, справочные таблицы, формулы, каталог газовых датчиков FIGARO и реестр производителей.'}]
})
</script>
