<template>
  <div class="engineering-page">
    <div class="eng-container">
      <nav class="eng-breadcrumb" aria-label="Хлебные крошки">
        <NuxtLink to="/">Главная</NuxtLink><span>/</span>
        <NuxtLink to="/konstruktorskoe-byuro">Конструкторское бюро</NuxtLink><span>/</span>
        <span>Полезное для инженера</span>
      </nav>
      <header class="eng-header">
        <div>
          <h1>Инженерная лаборатория ЦРТСХК</h1>
          <p>Расчёты, справочные материалы и сведения о газовых датчиках для инженеров и разработчиков.</p>
        </div>
      </header>
      <nav class="eng-tabs" aria-label="Разделы инженерной лаборатории">
        <NuxtLink
          v-for="tab in LAB_TABS"
          :key="tab.id"
          :to="{ path: route.path, query: routeForLab(route.query, tab.id) }"
          :class="{ active: section === tab.id }"
          :aria-current="section === tab.id ? 'page' : undefined"
        >{{ tab.title }}</NuxtLink>
      </nav>
      <EngineeringLabV5 />
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import EngineeringLabV5 from '~/components/engineering/EngineeringLabV5.vue'
import { LAB_TABS, labState, routeForLab } from '~/utils/engineering/lab-v5-route.mjs'
import '~/assets/css/engineering.css'

const route = useRoute()
const section = computed(() => labState(route.query).tab)

useHead({
  title: 'Полезное для инженера — Инженерная лаборатория ЦРТСХК — ГосНИИхиманалит',
  meta: [{ name: 'description', content: 'Инженерные калькуляторы, справочные таблицы, формулы, каталоги газовых датчиков и реестр производителей.' }]
})
</script>
