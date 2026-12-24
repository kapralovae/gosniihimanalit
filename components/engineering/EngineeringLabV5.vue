<template>
  <div class="lab-embed">
    <iframe
      ref="frame"
      title="Инженерная лаборатория"
      :src="src"
      :style="{ height: height + 'px' }"
      @load="sync"
    />
    <p v-if="!ready" class="lab-fallback">
      <a :href="standalone" target="_blank" rel="noopener noreferrer">Открыть лабораторию в отдельном окне</a>
    </p>
  </div>
</template>

<script setup>
import { ref, computed, watch, onMounted, onBeforeUnmount } from 'vue'
import { labState, labURL, routeForLab, validLabRoute } from '~/utils/engineering/lab-v5-route.mjs'

const route = useRoute()
const router = useRouter()
const channel = 'himanalit-engineering-v5'
const frame = ref(null)
const height = ref(650)
const ready = ref(false)

const state = computed(() => labState(route.query))
const standalone = computed(() => labURL(state.value))
// A single frame instance preserves entered data on tab switches.
const src = labURL(state.value, true)

function sync() {
  if (!import.meta.client) return
  const dst = frame.value?.contentWindow
  if (!dst) return
  dst.postMessage({ channel, type: 'open', ...state.value }, window.location.origin)
  dst.postMessage({ channel, type: 'measure' }, window.location.origin)
}

function receive(event) {
  const msg = event.data
  if (event.origin !== window.location.origin ||
      event.source !== frame.value?.contentWindow ||
      msg?.channel !== channel) return

  if (msg.type === 'height' && Number.isFinite(msg.height) &&
      msg.height > 0 && msg.height < 200000) {
    ready.value = true
    height.value = Math.ceil(msg.height)
  } else if (msg.type === 'scroll' && Number.isFinite(msg.top) &&
    msg.top >= 0 && msg.top <= height.value + 10000) {
    window.scrollTo(0, Math.max(0,
      frame.value.getBoundingClientRect().top + window.scrollY + msg.top - 96))
  } else if (msg.type === 'route' && validLabRoute(msg.tab, msg.hash)) {
    const current = labState(router.currentRoute.value.query)
    if (current.tab === msg.tab && current.hash === msg.hash) return
    const to = { path: route.path, query: routeForLab(router.currentRoute.value.query, msg.tab, msg.hash) }
    if (msg.replace) router.replace(to)
    else router.push(to)
  }
}

watch(() => [state.value.tab, state.value.hash], sync)
onMounted(() => {
  window.addEventListener('message', receive)
  sync()
})
onBeforeUnmount(() => window.removeEventListener('message', receive))
</script>

<style scoped>
.lab-embed { min-width: 0; width: 100%; }
.lab-embed iframe { display: block; width: 100%; border: 0; }
.lab-fallback { margin: 12px 0; }
</style>
