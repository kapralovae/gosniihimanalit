<template>
  <svg
    class="site-icon"
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 24 24"
    :width="size"
    :height="size"
    fill="none"
    stroke="currentColor"
    :stroke-width="strokeWidth"
    stroke-linecap="round"
    stroke-linejoin="round"
    aria-hidden="true"
    focusable="false"
  >
    <path :d="paths[name] || paths['file-text']" />
  </svg>
</template>

<script setup>
// Общий набор контурных иконок. Цвет — currentColor, без шрифтов и emoji.
defineProps({
  name: { type: String, required: true },
  size: { type: [Number, String], default: 20 },
  strokeWidth: { type: [Number, String], default: 1.8 }
})

const paths = {
  phone: 'M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.12.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.8 12.8 0 0 0 2.81.7A2 2 0 0 1 22 16.92z',
  mail: 'M4 5h16a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2z M3 7l9 6 9-6',
  'map-pin': 'M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0z M12 7.5a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5z',
  clock: 'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20z M12 6v6l4 2',
  map: 'M3 5l6-2 6 2 6-2v16l-6 2-6-2-6 2z M9 3v16 M15 5v16',
  'file-text': 'M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z M14 2v6h6 M8 13h8 M8 17h8',
  award: 'M8 3h8v8a4 4 0 0 1-8 0V3z M8 6H5v2a4 4 0 0 0 3 4 M16 6h3v2a4 4 0 0 1-3 4 M12 15v4 M8 21h8',
  search: 'M11 3a8 8 0 1 0 0 16 8 8 0 0 0 0-16z M17 17l5 5',
  download: 'M12 3v12 M7 10l5 5 5-5 M4 17v4h16v-4',
  box: 'M12 2l9 5-9 5-9-5z M3 7v10l9 5 9-5V7 M12 12v10',
  droplet: 'M12 2s-7 8-7 12a7 7 0 0 0 14 0c0-4-7-12-7-12z M9 16a3 3 0 0 0 3 3',
  wrench: 'M14.7 6.3a5 5 0 0 0-6.4 6.4l-6 6a2 2 0 0 0 3 3l6-6a5 5 0 0 0 6.4-6.4l-3.2 3.2-3-3z',
  flask: 'M9 3h6 M10 3v7l-6 9a2 2 0 0 0 1.7 3h12.6a2 2 0 0 0 1.7-3l-6-9V3 M7 16h10',
  gauge: 'M12 3a9 9 0 1 0 9 9 9 9 0 0 0-9-9z M12 12l5-4 M7 17h10',
  factory: 'M3 21V9l6 3V9l6 3V5h6v16z M7 17h1 M12 17h1 M17 17h1',
  building: 'M4 21V4h16v17 M2 21h20 M8 8h2 M14 8h2 M8 12h2 M14 12h2 M10 21v-5h4v5',
  'clipboard-list': 'M9 3h6l1 2h3a2 2 0 0 1 2 2v13a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2h3z M9 3v4h6V3 M8 12h1 M12 12h5 M8 16h1 M12 16h5',
  'chevron-left': 'M15 18l-6-6 6-6',
  'chevron-right': 'M9 6l6 6-6 6',
  'chevron-down': 'M6 9l6 6 6-6',
  'arrow-right': 'M4 12h16 M14 6l6 6-6 6',
  close: 'M18 6L6 18 M6 6l12 12',
  home: 'M3 10l9-7 9 7 M5 9v12h14V9 M9 21v-7h6v7',
  check: 'M5 12l4 4L19 6',
  tools: 'M14.5 6.5a5 5 0 0 0-7 7L3 18a2 2 0 0 0 3 3l4.5-4.5a5 5 0 0 0 7-7L14 13l-3-3z'
}
</script>

<style scoped>
.site-icon {
  display: inline-block;
  flex: none;
  vertical-align: -0.15em;
  color: inherit;
}
</style>
