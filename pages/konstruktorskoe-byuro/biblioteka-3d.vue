<template>
  <div class="kb-page">
    <div class="container">
      <nav class="breadcrumb" aria-label="Хлебные крошки">
        <NuxtLink to="/">Главная</NuxtLink>
        <span class="separator" aria-hidden="true">/</span>
        <NuxtLink to="/konstruktorskoe-byuro">Конструкторское бюро</NuxtLink>
        <span class="separator" aria-hidden="true">/</span>
        <span class="current" aria-current="page">Библиотека 3D-моделей</span>
      </nav>

      <h1 class="page-title">Библиотека 3D-моделей</h1>

      <div class="search-section">
        <div class="search-input-wrapper">
          <span class="search-icon" aria-hidden="true">
            <SiteIcon name="search" :size="18" />
          </span>
          <input
            v-model="searchQuery"
            type="search"
            class="search-input"
            placeholder="Найти модель..."
            aria-label="Поиск 3D-моделей"
          />
        </div>

        <select v-model="selectedFormat" class="filter-select" aria-label="Формат">
          <option value="">Все форматы</option>
          <option v-for="format in formats" :key="format" :value="format">
            {{ format }}
          </option>
        </select>

      </div>

      <nav class="category-tabs" aria-label="Категории 3D-моделей">
        <button
          type="button"
          class="category-tab"
          :class="{ active: selectedCategory === '' }"
          :aria-pressed="selectedCategory === ''"
          @click="selectedCategory = ''"
        >
          Все модели
        </button>
        <button
          v-for="category in categories"
          :key="category"
          type="button"
          class="category-tab"
          :class="{ active: selectedCategory === category }"
          :aria-pressed="selectedCategory === category"
          @click="selectedCategory = category"
        >
          {{ category }}
        </button>
        <button
          v-if="hasUncategorized"
          type="button"
          class="category-tab"
          :class="{ active: selectedCategory === '__none__' }"
          :aria-pressed="selectedCategory === '__none__'"
          @click="selectedCategory = '__none__'"
        >
          Без категории
        </button>
      </nav>

      <p v-if="modelsError" class="status-message" role="alert">
        Не удалось загрузить библиотеку 3D-моделей.
      </p>
      <p v-else-if="loading" class="status-message" role="status">
        Загрузка моделей...
      </p>
      <template v-else>
        <div class="results-line" aria-live="polite">
          Моделей: {{ filteredModels.length }}
          <span v-if="filteredModels.length !== modelList.length">
            из {{ modelList.length }}
          </span>
          <button
            v-if="hasFilters"
            class="reset-button"
            type="button"
            @click="resetFilters"
          >
            Сбросить
          </button>
        </div>

        <p v-if="!filteredModels.length" class="status-message">
          Модели не найдены.
        </p>

        <div v-else class="models-grid">
          <article
            v-for="model in filteredModels"
            :key="model.id"
            class="model-card"
          >
            <button
              type="button"
              class="model-preview"
              :aria-label="'Предпросмотр: ' + model.name"
              :title="'Предпросмотр: ' + model.name"
              @click="openPreview(model)"
            >
              <img
                v-if="hasPreview(model)"
                :src="previewUrl(model)"
                :alt="model.name"
                class="preview-image"
                loading="lazy"
                decoding="async"
                @error="markMissing($event)"
              />
              <span v-else class="preview-placeholder" aria-hidden="true">
                <SiteIcon name="box" :size="36" />
              </span>
              <span class="preview-open" aria-hidden="true">
                <SiteIcon name="search" :size="17" />
              </span>
            </button>

            <div class="model-info">
              <button
                type="button"
                class="model-name"
                :title="model.name"
                @click="openPreview(model)"
              >
                {{ model.name }}
              </button>

              <div class="model-footer">
                <div class="model-meta">
                  <span>{{ modelFormat(model) || '3D' }}</span>
                  <span v-if="model.size" class="meta-dot" aria-hidden="true">·</span>
                  <span v-if="model.size">{{ model.size }}</span>
                </div>

                <a
                  v-if="model.file_url"
                  class="download-btn"
                  :href="model.file_url"
                  :download="downloadName(model)"
                  :title="'Скачать ' + model.name"
                  :aria-label="'Скачать ' + model.name"
                  @click="trackDownload(model)"
                >
                  <SiteIcon name="download" :size="19" />
                </a>
                <span
                  v-else
                  class="download-btn unavailable"
                  title="Файл не прикреплён"
                  aria-label="Файл не прикреплён"
                >
                  <SiteIcon name="download" :size="19" />
                </span>
              </div>
            </div>
          </article>
        </div>
      </template>
    </div>

    <!-- Нативный dialog блокирует фоновую страницу и поддерживает Escape. -->
    <dialog
      ref="previewDialog"
      class="preview-dialog"
      aria-labelledby="preview-title"
      @close="activeId = null"
      @click.self="closePreview"
      @keydown.left.prevent="stepPreview(-1)"
      @keydown.right.prevent="stepPreview(1)"
    >
      <div v-if="activeModel" class="dialog-content">
        <header class="dialog-header">
          <div class="dialog-heading">
            <h2 id="preview-title">{{ activeModel.name }}</h2>
            <p class="dialog-meta">
              {{ [modelFormat(activeModel), activeModel.size, activeModel.category].filter(Boolean).join(' · ') }}
            </p>
          </div>
          <button
            class="dialog-close"
            type="button"
            aria-label="Закрыть предпросмотр"
            title="Закрыть"
            @click="closePreview"
          >
            <span aria-hidden="true">×</span>
          </button>
        </header>

        <div class="dialog-preview">
          <img
            v-if="hasPreview(activeModel)"
            :key="activeModel.id"
            :src="previewUrl(activeModel)"
            :alt="activeModel.name"
            class="dialog-image"
            @error="markMissing($event)"
          />
          <div v-else class="dialog-placeholder">
            <SiteIcon name="box" :size="64" />
            <p>Предпросмотр пока не создан</p>
          </div>

          <button
            type="button"
            class="nav-arrow prev"
            :disabled="filteredModels.length < 2"
            aria-label="Предыдущая модель"
            title="Предыдущая модель"
            @click="stepPreview(-1)"
          >
            <SiteIcon name="chevron-left" :size="26" />
          </button>
          <button
            type="button"
            class="nav-arrow next"
            :disabled="filteredModels.length < 2"
            aria-label="Следующая модель"
            title="Следующая модель"
            @click="stepPreview(1)"
          >
            <SiteIcon name="chevron-right" :size="26" />
          </button>
        </div>

        <footer class="dialog-footer">
          <span>{{ activeIndex + 1 }} / {{ filteredModels.length }}</span>
          <a
            v-if="activeModel.file_url"
            class="dialog-download"
            :href="activeModel.file_url"
            :download="downloadName(activeModel)"
            @click="trackDownload(activeModel)"
          >
            <SiteIcon name="download" :size="18" />
            Скачать
          </a>
        </footer>
      </div>
    </dialog>
  </div>
</template>

<script setup>
import { ref, computed, nextTick, onMounted } from 'vue'

const searchQuery = ref('')
const selectedFormat = ref('')
const selectedCategory = ref('')
const activeId = ref(null)
const previewDialog = ref(null)
const missingPreviews = ref(new Set())
const previewsMounted = ref(false)

onMounted(() => { previewsMounted.value = true })

const {
  data: models,
  pending: loading,
  error: modelsError
} = await useFetch('/api/models-3d', {
  default: () => [],
  deep: true
})

const modelList = computed(() => Array.isArray(models.value) ? models.value : [])

function modelFormat(model) {
  const format = String(model.format || '').trim().replace(/^\./, '').toUpperCase()
  if (format === 'STP') return 'STEP'
  if (format === 'IGS') return 'IGES'
  return format
}

function categoryOf(model) {
  return String(model.category || '').trim()
}

// Порядок основных разделов; новые категории из SQLite появляются автоматически.
const categoryOrder = [
  'Приборы и блоки',
  'Разъёмы',
  'Переключатели и тумблеры',
  'Индикация',
  'Электронные модули',
  'Корпуса и крепёж',
  'Прочее'
]

function compareCategories(a, b) {
  const rank = value => {
    if (!value) return categoryOrder.length + 2
    const index = categoryOrder.indexOf(value)
    return index >= 0 ? index : categoryOrder.length + 1
  }
  return rank(a) - rank(b) || a.localeCompare(b, 'ru', { numeric: true })
}

const categories = computed(() =>
  [...new Set(modelList.value.map(categoryOf).filter(Boolean))]
    .sort(compareCategories)
)

const formats = computed(() =>
  [...new Set(modelList.value.map(modelFormat).filter(Boolean))]
    .sort()
)

const hasUncategorized = computed(() =>
  modelList.value.some(model => !categoryOf(model))
)

const hasFilters = computed(() =>
  Boolean(searchQuery.value || selectedFormat.value || selectedCategory.value)
)

const filteredModels = computed(() => {
  const query = searchQuery.value.trim().toLowerCase()
  return modelList.value.filter(model => {
    const matchesSearch = !query ||
      [model.name, model.description, model.category].some(value =>
        String(value || '').toLowerCase().includes(query)
      )
    const matchesFormat = !selectedFormat.value ||
      modelFormat(model) === selectedFormat.value
    const category = categoryOf(model)
    const matchesCategory = !selectedCategory.value ||
      (selectedCategory.value === '__none__'
        ? !category
        : category === selectedCategory.value)
    return matchesSearch && matchesFormat && matchesCategory
  }).sort((a, b) =>
    compareCategories(categoryOf(a), categoryOf(b)) ||
    String(a.name || '').localeCompare(String(b.name || ''), 'ru', { numeric: true })
  )
})

function resetFilters() {
  searchQuery.value = ''
  selectedFormat.value = ''
  selectedCategory.value = ''
}

// Превью хранятся рядом с моделями, независимо от .output и без изменения SQLite.
// Будущий генератор сохраняет public/models/preview-<id>.webp.
// Если API впоследствии добавит preview_url, используем это поле в первую очередь.
function previewUrl(model) {
  return model.preview_url || ('/models/preview-' + encodeURIComponent(model.id) + '.webp')
}

function hasPreview(model) {
  return previewsMounted.value && model && model.id != null && !missingPreviews.value.has(previewUrl(model))
}

function markMissing(event) {
  const src = event.target?.getAttribute('src')
  if (src) missingPreviews.value.add(src)
}

const activeIndex = computed(() =>
  filteredModels.value.findIndex(model => model.id === activeId.value)
)

const activeModel = computed(() =>
  activeIndex.value >= 0 ? filteredModels.value[activeIndex.value] : null
)

async function openPreview(model) {
  activeId.value = model.id
  await nextTick()
  if (previewDialog.value && !previewDialog.value.open) {
    previewDialog.value.showModal()
  }
}

function closePreview() {
  if (previewDialog.value?.open) previewDialog.value.close()
}

function stepPreview(direction) {
  const count = filteredModels.value.length
  if (count < 2) return
  const next = (Math.max(0, activeIndex.value) + direction + count) % count
  activeId.value = filteredModels.value[next].id
}

function downloadName(model) {
  const url = String(model.file_url || '')
  const ext = url.split(/[?#]/)[0].match(/\.([a-z0-9]+)$/i)?.[1]
  const name = String(model.name || 'model')
    .replace(/[<>:"/\\|?*\x00-\x1f]/g, '_')
    .trim()
  if (!ext) return ''
  return name.toLowerCase().endsWith('.' + ext.toLowerCase())
    ? name
    : name + '.' + ext
}

async function trackDownload(model) {
  if (!model.file_url || model.id == null) return
  try {
    await $fetch(`/api/models-3d/${model.id}/download`, { method: 'POST' })
    model.downloads = (Number(model.downloads) || 0) + 1
  } catch (error) {
    console.error('Ошибка счётчика скачиваний:', error)
  }
}

useHead({
  title: 'Библиотека 3D моделей - ГосНИИхиманалит',
  meta: [{
    name: 'description',
    content: 'Библиотека 3D моделей ГосНИИхиманалит: модели оборудования, датчиков, компонентов'
  }]
})
</script>

<style scoped>
.kb-page {
  padding: 1.5rem 0 2.5rem;
  min-height: 100vh;
}

.container {
  width: 100%;
  max-width: 1320px;
  margin: 0 auto;
  padding: 0 20px;
}

.breadcrumb {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 7px;
  margin: 0 0 1.1rem;
  font-size: 13px;
  line-height: 1.5;
}
.breadcrumb a { color: #103d33; text-decoration: none; }
.breadcrumb a:hover { text-decoration: underline; }
.separator, .current { color: #6b7069; }

.page-title {
  color: #103d33;
  font-size: clamp(1.7rem, 3vw, 2.3rem);
  font-weight: 700;
  line-height: 1.2;
  margin: 0 0 1.2rem;
}

.search-section {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(130px, 190px);
  align-items: center;
  gap: 10px;
  margin-bottom: 13px;
}

.search-input-wrapper { position: relative; min-width: 0; }
.search-icon {
  position: absolute;
  left: 12px;
  top: 50%;
  transform: translateY(-50%);
  display: flex;
  color: #52665c;
  pointer-events: none;
}

.search-input, .filter-select {
  box-sizing: border-box;
  width: 100%;
  min-width: 0;
  height: 39px;
  border: 1px solid #d5d6ca;
  border-radius: 4px;
  background: #fbfaf6;
  color: #183e34;
  font: inherit;
  font-size: 14px;
}
.search-input { padding: 0 10px 0 38px; }
.filter-select {
  appearance: none;
  padding: 0 28px 0 9px;
  cursor: pointer;
  background-image:
    linear-gradient(45deg, transparent 50%, #103d33 50%),
    linear-gradient(135deg, #103d33 50%, transparent 50%);
  background-position: right 15px center, right 10px center;
  background-size: 5px 5px, 5px 5px;
  background-repeat: no-repeat;
}
.search-input:focus, .filter-select:focus {
  outline: 2px solid #648273;
  outline-offset: 1px;
}

/* Видимые категории вместо отдельного выпадающего списка. */
.category-tabs {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 7px;
  margin: 0 0 15px;
}

.category-tab {
  box-sizing: border-box;
  min-height: 34px;
  padding: 6px 12px;
  border: 1px solid #cdd4c7;
  border-radius: 4px;
  background: #fbfaf6;
  color: #103d33;
  font: inherit;
  font-size: 13px;
  line-height: 1.3;
  cursor: pointer;
  transition: background .15s, border-color .15s;
}

.category-tab:hover {
  border-color: #81968a;
  background: #edf0e7;
}

.category-tab.active,
.category-tab.active:hover {
  border-color: #103d33;
  background: #103d33;
  color: #fff;
}

.category-tab:focus-visible {
  outline: 2px solid #9a7837;
  outline-offset: 2px;
}

.results-line {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: 4px;
  min-height: 22px;
  margin-bottom: 9px;
  color: #647064;
  font-size: 13px;
}
.reset-button {
  margin-left: 8px;
  border: none;
  background: none;
  color: #103d33;
  font: inherit;
  cursor: pointer;
  text-decoration: underline;
}
.status-message {
  color: #566259;
  padding: 1rem 0;
}

.models-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(185px, 1fr));
  align-items: stretch;
  gap: 11px;
}

.model-card {
  min-width: 0;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  border: 1px solid #d9d9cc;
  border-radius: 5px;
  background: #fbfaf5;
  transition: border-color .16s, box-shadow .16s;
}
.model-card:hover, .model-card:focus-within {
  border-color: #81968a;
  box-shadow: 0 3px 12px rgba(16, 61, 51, .08);
}

.model-preview {
  box-sizing: border-box;
  position: relative;
  width: 100%;
  aspect-ratio: 16 / 10;
  max-height: 128px;
  min-height: 82px;
  display: flex;
  align-items: center;
  justify-content: center;
  border: 0;
  border-bottom: 1px solid #e4e6db;
  padding: 6px;
  background: #eef0ea;
  cursor: zoom-in;
}
.preview-image {
  display: block;
  width: 100%;
  height: 100%;
  min-height: 0;
  object-fit: contain;
}
.preview-placeholder { display: flex; color: #8a9b91; }
.preview-open {
  position: absolute;
  right: 6px;
  top: 6px;
  width: 28px;
  height: 28px;
  display: grid;
  place-items: center;
  background: rgba(251, 250, 245, .94);
  color: #103d33;
  border: 1px solid #d2dbd1;
  border-radius: 4px;
}

.model-info {
  flex: 1;
  min-width: 0;
  padding: 8px 9px 7px;
  display: flex;
  flex-direction: column;
}
.model-name {
  display: -webkit-box;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
  overflow: hidden;
  min-width: 0;
  min-height: 2.65em;
  max-height: 2.65em;
  width: 100%;
  margin: 0 0 3px;
  border: 0;
  padding: 0;
  background: none;
  color: #103d33;
  text-align: left;
  font: inherit;
  font-size: 14px;
  font-weight: 600;
  line-height: 1.32;
  overflow-wrap: anywhere;
  cursor: pointer;
}
.model-name:hover { text-decoration: underline; }

.model-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 5px;
  margin-top: auto;
}
.model-meta {
  min-width: 0;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 4px;
  color: #657369;
  font-size: 11.5px;
  line-height: 1.25;
}
.meta-dot { color: #a0a9a0; }

.download-btn {
  box-sizing: border-box;
  display: grid;
  place-items: center;
  flex: 0 0 32px;
  width: 32px;
  height: 32px;
  border: 1px solid #103d33;
  border-radius: 4px;
  background: #103d33;
  color: #fff;
  text-decoration: none;
  cursor: pointer;
  transition: background .15s, border-color .15s;
}
.download-btn:hover {
  background: #20594a;
  border-color: #20594a;
}
.download-btn.unavailable {
  background: #e2e5df;
  border-color: #d3d9d1;
  color: #89968d;
  cursor: default;
}

.model-preview:focus-visible, .model-name:focus-visible, .download-btn:focus-visible,
.nav-arrow:focus-visible, .dialog-close:focus-visible, .dialog-download:focus-visible,
.reset-button:focus-visible {
  outline: 2px solid #9a7837;
  outline-offset: -2px;
}

/* Увеличенное превью. Стрелки остаются видны постоянно. */
.preview-dialog {
  box-sizing: border-box;
  position: fixed;
  inset: 0;
  width: min(840px, calc(100vw - 28px));
  max-width: calc(100vw - 28px);
  max-height: calc(100dvh - 28px);
  margin: auto;
  overflow: auto;
  padding: 0;
  border: 1px solid #c8d1c7;
  border-radius: 7px;
  background: #fbfaf5;
  color: #103d33;
  box-shadow: 0 24px 80px rgba(0, 0, 0, .28);
}
.preview-dialog::backdrop { background: rgba(18, 30, 25, .66); }
.dialog-header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
  padding: 14px 16px;
  border-bottom: 1px solid #d9ded5;
}
.dialog-heading { min-width: 0; }
.dialog-heading h2 {
  margin: 0;
  font-size: clamp(1rem, 2.5vw, 1.4rem);
  font-weight: 700;
  line-height: 1.35;
  overflow-wrap: anywhere;
}
.dialog-meta {
  margin: 4px 0 0;
  color: #67736a;
  font-size: 13px;
}
.dialog-close {
  flex: 0 0 34px;
  height: 34px;
  border: 1px solid #d3dbd1;
  border-radius: 4px;
  background: #f2f3ed;
  color: #103d33;
  font: inherit;
  font-size: 28px;
  line-height: 1;
  cursor: pointer;
}

.dialog-preview {
  position: relative;
  display: grid;
  place-items: center;
  height: min(56vh, 500px);
  min-height: 180px;
  padding: 12px 52px;
  background: #eef0ea;
}
.dialog-image {
  display: block;
  width: 100%;
  height: 100%;
  min-height: 0;
  object-fit: contain;
}
.dialog-placeholder {
  text-align: center;
  color: #75867a;
  font-size: 14px;
}
.dialog-placeholder p { margin: 10px 0 0; }
.nav-arrow {
  position: absolute;
  top: 50%;
  transform: translateY(-50%);
  display: grid;
  place-items: center;
  width: 38px;
  height: 46px;
  border: 1px solid #244e41;
  border-radius: 4px;
  background: #103d33;
  color: #fff;
  cursor: pointer;
}
.nav-arrow.prev { left: 8px; }
.nav-arrow.next { right: 8px; }
.nav-arrow:not(:disabled):hover { background: #20594a; }
.nav-arrow:disabled {
  opacity: .35;
  cursor: default;
}

.dialog-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 12px 16px;
  border-top: 1px solid #d9ded5;
  font-size: 13px;
  color: #637065;
}
.dialog-download {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  min-height: 36px;
  padding: 6px 12px;
  border-radius: 4px;
  background: #103d33;
  color: #fff;
  font-size: 14px;
  text-decoration: none;
}
.dialog-download:hover { background: #20594a; }

@media (max-width: 760px) {
  .kb-page { padding-top: 1rem; }
  .container { padding: 0 12px; }
  .search-section {
    grid-template-columns: minmax(0, 1fr) minmax(106px, 38%);
    gap: 8px;
  }
  .category-tabs { gap: 5px; margin-bottom: 12px; }
  .category-tab { font-size: 12px; padding: 6px 9px; }
  .models-grid { grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 9px; }
  .model-info { padding: 7px; }
}

@media (max-width: 560px) {
  .models-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px; }
  .model-name { font-size: 13px; }
  .model-meta { font-size: 11px; }
  .model-preview { min-height: 74px; }
  .download-btn { width: 34px; height: 34px; flex-basis: 34px; }
  .dialog-preview { padding: 8px 42px; }
  .nav-arrow { width: 32px; }
  .nav-arrow.prev { left: 4px; }
  .nav-arrow.next { right: 4px; }
}

@media (prefers-reduced-motion: reduce) {
  .model-card, .download-btn { transition: none; }
}
</style>
