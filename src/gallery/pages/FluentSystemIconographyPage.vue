<template>
  <div class="fluent-system-picker">
    <StackPanel Orientation="Horizontal" Spacing="8" class="collection-switch">
      <Button :Style="legacy ? '{StaticResource DefaultButtonStyle}' : '{StaticResource AccentButtonStyle}'"
        :aria-pressed="!legacy" @click="legacy = false" Content="Fluent System Icons" />
      <Button :Style="legacy ? '{StaticResource AccentButtonStyle}' : '{StaticResource DefaultButtonStyle}'"
        :aria-pressed="legacy" @click="legacy = true" :Content="labels.legacy" />
    </StackPanel>

    <LegacyIconographyPage v-if="legacy" />
    <Page v-else>
      <div class="catalog" data-fluent-system-catalog>
        <TextBlock Text="Fluent System Icons" FontSize="28" FontWeight="SemiBold" />
        <div class="filters">
          <TextBox v-model:Text="query" class="fluent-system-search" :PlaceholderText="labels.search"
            :aria-label="labels.search" />
          <ComboBox :ItemsSource="styleOptions" :SelectedIndex="styleIndex"
            :aria-label="labels.style" @SelectionChanged="chooseStyle" />
          <TextBlock :Text="labels.count(filtered.length)" FontSize="14" />
        </div>
        <div class="workspace">
          <VirtualizingUniformGrid class="fluent-system-grid" :aria-label="labels.icons"
            :items="filtered" :item-key="keyOf" :item-label="keyOf" :selected-key="selected?.name"
            :item-width="116" :item-height="82" :gap="8" :padding="8" @select="pick">
            <template #default="{ item }">
              <div class="fluent-system-tile">
                <FluentPreview :icon="representative(item)" :size="28" />
                <TextBlock :Text="item.name" FontSize="12" TextTrimming="CharacterEllipsis" TextWrapping="NoWrap" />
              </div>
            </template>
          </VirtualizingUniformGrid>
          <div v-if="selected && active" class="detail" aria-live="polite">
            <FluentPreview :icon="active" :size="64" />
            <TextBlock :Text="selected.name" FontSize="18" FontWeight="SemiBold" TextWrapping="Wrap" />
            <ComboBox :ItemsSource="variantOptions" :SelectedIndex="variantIndex"
              :aria-label="labels.variant" @SelectionChanged="chooseVariant" />
            <TextBlock :Text="description" FontSize="14" TextWrapping="Wrap" />
            <CopyButton v-if="glyphText" :text="glyphText" :label="labels.copy" :copied-message="labels.copied"
              class="fluent-copy" />
            <CopyButton v-else-if="svgText(active.value)" :text="svgText(active.value)" :label="labels.copySvg"
              :copied-message="labels.copied" class="fluent-copy" />
          </div>
          <TextBlock v-else :Text="labels.empty" Margin="12" />
        </div>
      </div>
    </Page>
  </div>
</template>

<script setup>
import { computed, defineAsyncComponent, defineComponent, h, ref, shallowRef, watch } from 'vue'
import { Button, ComboBox, FontIcon, Page, StackPanel, TextBlock, TextBox, VirtualizingUniformGrid } from 'winuionweb'
import source from 'winuionweb/fluent-system-catalog'
import 'winuionweb/fluent-system.css'
import CopyButton from '../components/CopyButton.vue'

const LegacyIconographyPage = defineAsyncComponent(() => import('./IconographyPage.vue'))
const legacy = ref(false)
const query = ref('')
const styleIndex = ref(0)
const variantIndex = ref(0)
const selectedName = ref('')
const vectors = shallowRef(null)
let vectorLoad

const english = !document.documentElement.lang.toLowerCase().startsWith('zh')
const labels = english ? {
  legacy: 'WinUI code points', search: 'Search icon name or code point', style: 'Icon style',
  icons: 'Fluent System Icons', variant: 'Icon variant', count: n => n.toLocaleString() + ' icons',
  copy: 'Copy glyph', copySvg: 'Copy SVG', copied: 'Copied', empty: 'No matching icons',
} : {
  legacy: 'WinUI 兼容码位', search: '按图标名称或码位搜索', style: '图标样式',
  icons: 'Fluent 系统图标', variant: '图标变体', count: n => n.toLocaleString() + ' 个图标',
  copy: '复制字形', copySvg: '复制 SVG', copied: '已复制', empty: '没有匹配的图标',
}

const styleKeys = ['all', 'regular', 'filled', 'light', 'color', 'resizable']
const names = english
  ? { all: 'All styles', regular: 'Regular', filled: 'Filled', light: 'Light', color: 'Color', resizable: 'Resizable' }
  : { all: '全部样式', regular: '线框', filled: '填充', light: '细线', color: '彩色', resizable: '可缩放' }
const styleOptions = styleKeys.map(k => names[k])
const families = { regular: 'Fluent System Icons Regular', filled: 'Fluent System Icons Filled', light: 'Fluent System Icons Light', resizable: 'Fluent System Icons Resizable' }
const unicode = n => 'U+' + n.toString(16).toUpperCase()
const all = Object.entries(source).map(([name, styles]) => ({
  name,
  variants: styleKeys.slice(1).flatMap(style =>
    (styles[style] ?? []).map(([size, value, locale, resizableStyle]) => ({
      style, size, value, locale, resizableStyle, family: typeof value === 'number' ? families[style] : undefined,
    }))),
}))
const keyOf = icon => icon.name
const style = computed(() => styleKeys[styleIndex.value] ?? 'all')
const filtered = computed(() => {
  const q = query.value.trim().toLowerCase()
  const terms = q.replace(/[_-]+/g, ' ').split(/\s+/).filter(Boolean)
  const exact = terms.join('_')
  const cp = /^(?:u\+|0x)?([0-9a-f]{4,6})$/.exec(q)
  return all.filter(item => {
    const variants = item.variants.filter(v => style.value === 'all' || v.style === style.value)
    if (!variants.length) return false
    return terms.every(word => item.name.replaceAll('_', ' ').includes(word)) ||
      (!!cp && variants.some(v => typeof v.value === 'number' && v.value === parseInt(cp[1], 16)))
  }).sort((a, b) => exact ? Number(b.name === exact) - Number(a.name === exact) ||
    Number(b.name.startsWith(exact)) - Number(a.name.startsWith(exact)) : 0)
})
const selected = computed(() => filtered.value.find(x => x.name === selectedName.value) ?? filtered.value[0])
function score(a, b) {
  return Number(Boolean(a.locale)) - Number(Boolean(b.locale)) ||
    Math.abs(a.size - 24) - Math.abs(b.size - 24) || b.size - a.size || Number(typeof a.value === 'string') - Number(typeof b.value === 'string')
}
function forStyle(icon) {
  return icon.variants.filter(v => style.value === 'all' || v.style === style.value)
}
function representative(icon) {
  const items = forStyle(icon)
  const steady = style.value === 'all' ? items.filter(x => x.style === 'regular') : items
  return (steady.length ? steady : items).toSorted(score)[0]
}
const options = computed(() => selected.value ? forStyle(selected.value) : [])
const variantOptions = computed(() => options.value.map(v => [
  names[v.style], v.size + ' px', v.resizableStyle ? names[v.resizableStyle] : '', v.locale.toUpperCase(),
].filter(Boolean).join(' · ')))
const active = computed(() => options.value[variantIndex.value])
const description = computed(() => active.value ? [variantOptions.value[variantIndex.value],
  typeof active.value.value === 'number' ? unicode(active.value.value) : 'SVG'].join(' · ') : '')
const glyphText = computed(() => {
  const v = active.value
  return typeof v?.value === 'number' ? '<FontIcon FontFamily="' + v.family + '" Glyph="&#x' + v.value.toString(16).toUpperCase() + ';" />' : ''
})
function chooseStyle(_sender, args) {
  const index = styleOptions.indexOf(args?.AddedItems?.[0])
  if (index >= 0 && index !== styleIndex.value) styleIndex.value = index
}
function chooseVariant(_sender, args) {
  const index = variantOptions.value.indexOf(args?.AddedItems?.[0])
  if (index >= 0 && index !== variantIndex.value) variantIndex.value = index
}
function pick(item) { selectedName.value = item.name }
watch([selected, style], ([item]) => {
  variantIndex.value = item ? Math.max(0, options.value.indexOf(representative(item))) : 0
}, { immediate: true })
function svgText(value) { return typeof value === 'string' ? vectors.value?.[value] ?? '' : '' }
function loadVectors() {
  if (!vectorLoad) {
    vectorLoad = import('winuionweb/fluent-system-vectors')
      .then(m => { vectors.value = m.default })
      .catch(() => { vectorLoad = undefined })
  }
}
const FluentPreview = defineComponent({
  props: { icon: Object, size: Number },
  setup(props) {
    watch(() => props.icon?.value, value => { if (typeof value === 'string') loadVectors() }, { immediate: true })
    return () => {
      const icon = props.icon
      if (!icon) return null
      if (typeof icon.value === 'number') return h(FontIcon, {
        Glyph: String.fromCodePoint(icon.value), FontFamily: icon.family, FontSize: props.size,
        IsTextScaleFactorEnabled: false,
      })
      const svg = svgText(icon.value)
      return svg
        ? h('img', { src: 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg),
          width: props.size, height: props.size, alt: '', class: ['fluent-vector', { 'fluent-vector-monochrome': icon.style !== 'color' }] })
        : h('span', { 'aria-hidden': 'true', style: { width: props.size + 'px', height: props.size + 'px', display: 'inline-block' } })
    }
  },
})
</script>

<style scoped>
.fluent-system-picker { min-inline-size: 0; }
.collection-switch { padding: 8px clamp(12px, 3vw, 28px) 4px; flex-wrap: wrap; }
.catalog { padding: 12px clamp(12px, 3vw, 28px) 24px; min-inline-size: 0; }
.filters { display: flex; align-items: center; flex-wrap: wrap; gap: 10px; margin-block: 12px; }
.fluent-system-search { flex: 1 1 220px; max-inline-size: 430px; min-inline-size: 0; }
.workspace { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 230px); gap: 12px; }
.fluent-system-grid { block-size: clamp(280px, 62vh, 730px); min-inline-size: 0; }
.fluent-system-tile { display: grid; align-content: center; justify-items: center; inline-size: 100%; min-inline-size: 0; height: 100%; gap: 5px; padding: 4px; box-sizing: border-box; }
.detail { display: grid; align-content: start; justify-items: start; gap: 8px; padding: 12px; min-inline-size: 0; overflow-wrap: anywhere; background: var(--CardBackgroundFillColorDefaultBrush); border: 1px solid var(--CardStrokeColorDefaultBrush); border-radius: 4px; }
.fluent-vector { object-fit: contain; display: block; }
:global(.theme-dark) .fluent-vector-monochrome { filter: invert(1); }
@media (max-width: 720px) {
  .workspace { grid-template-columns: minmax(0, 1fr); }
  .detail { grid-row: 1; }
  .fluent-system-grid { block-size: max(280px, 50vh); }
}
</style>
