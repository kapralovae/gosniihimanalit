export const LAB_TABS = [
  { id: 'overview', title: 'Обзор' },
  { id: 'calculators', title: 'Калькуляторы' },
  { id: 'tables', title: 'Справочник' },
  { id: 'sensors', title: 'Газовые датчики' },
  { id: 'manufacturers', title: 'Производители' }
]

const tabIds = new Set(LAB_TABS.map(t => t.id))
const legacyRefs = new Map([
  ['reference', 'constants'], ['formulas', 'formulas'],
  ['substances', 'matter'], ['periodic', 'elements']
])
const legacyTools = new Map([
  ['solution-concentration', 'solution'], ['normal-volume', 'gas-normal'],
  ['pressure-converter', 'pressure'], ['sensor-ndir', 'sensor-power']
])

function str(v) {
  return typeof v === 'string' && v.length < 1000 ? v : ''
}

export function labState(query = {}) {
  const rawTab = str(query.tab)
  let tab = tabIds.has(rawTab) ? rawTab : 'overview'
  let hash = str(query.item)
  if (legacyRefs.has(rawTab)) {
    tab = 'tables'
    hash ||= legacyRefs.get(rawTab)
  }
  if (tab === 'calculators') {
    hash ||= str(query.tool)
    hash = legacyTools.get(hash) || hash
  }
  if (tab === 'tables') {
    hash = legacyRefs.get(hash) || hash
  }
  if (tab === 'overview') hash = ''
  return { tab, hash }
}

export function labURL(state, embed = false) {
  const url = new URL('/engineering-v5/index.html', 'https://local.invalid')
  if (embed) url.searchParams.set('embed', '1')
  url.searchParams.set('tab', state.tab)
  url.hash = state.hash || ''
  return url.pathname + url.search + url.hash
}

export function routeForLab(query, tab, hash = '') {
  const next = { ...query }
  // Old calculator selections / prefilled values are not new navigation state.
  for (const key of ['tab', 'item', 'tool', 'M', 's', 'tol']) delete next[key]
  if (tab !== 'overview') next.tab = tab
  if (hash && tab !== 'overview') next.item = hash
  return next
}

export function validLabRoute(tab, hash) {
  return tabIds.has(tab) && typeof hash === 'string' && hash.length < 1000
}
