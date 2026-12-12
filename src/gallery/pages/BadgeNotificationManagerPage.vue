<template>
  <ScrollViewer class="gallery-page-scroll" VerticalScrollBarVisibility="Auto" VerticalScrollMode="Auto">
    <StackPanel class="gallery-item-page badge-notifications-page">
      <InfoBar Margin="0,10,0,0" :Severity="loading || countSupported ? 'Informational' : 'Warning'" IsOpen="True" IsClosable="False"
        :Title="t('shell.badge.title.' + environment)" :Message="t(desktop ? 'shell.badge.notice.' + environment : 'shell.platform.badgeWeb')" />
      <ControlExample v-for="(sample, index) in badgeNotificationSamples" :key="sample.path" :SampleDefinition="sample.path"
        :HeaderText="sampleHeading(index)"
        :Theme="pageTheme" :Xaml="sample.xaml" :CSharp="sample.csharp"
        :Substitutions="[{ Key: 'BadgeCount', Value: String(validCount ? count : 5) }, { Key: 'SelectedGlyph', Value: glyph }]">
        <ControlExample.Example>
          <StackPanel Spacing="8">
            <Button v-if="index === 0" :Content="t('shell.badge.setCount')" Width="160"
              :IsEnabled="!loading && !busy && countSupported && validCount" @Click="apply(index, 'count')" />
            <Button v-if="index === 1 && glyphsSupported" :Content="t('shell.badge.setGlyph')" Width="160"
              :IsEnabled="!busy" @Click="apply(index, 'glyph')" />
            <Button v-if="index === 1 && showDotDemo" :Content="t('shell.badge.setDot')" Width="160"
              :IsEnabled="!loading && !busy && dotSupported" @Click="apply(index, 'dot')" />
            <Button :Content="t('shell.badge.clear')" Width="160" :IsEnabled="!loading && !busy && countSupported" @Click="apply(index, 'clear')" />
            <TextBlock v-if="results[index]" :Text="results[index]" TextWrapping="Wrap" aria-live="polite" />
          </StackPanel>
        </ControlExample.Example>
        <ControlExample.Options>
          <NumberBox v-if="index === 0" :Header="t('shell.badge.count')" v-model:Value="count" Minimum="1" Maximum="4294967295"
            SmallChange="1" LargeChange="10" Width="160" SpinButtonPlacementMode="Inline" />
          <ComboBox v-else-if="glyphsSupported" Header="BadgeNotificationGlyph" Width="160" :ItemsSource="glyphLabels"
            :SelectedIndex="glyphIndex" @SelectionChanged="(s: { SelectedIndex: number }) => glyphIndex = s.SelectedIndex" />
          <TextBlock v-else :Text="t('shell.badge.options.' + environment)" TextWrapping="Wrap" />
        </ControlExample.Options>
      </ControlExample>
    </StackPanel>
  </ScrollViewer>
</template>

<script setup lang="ts">
import { computed, onMounted, reactive, ref, watch } from 'vue'
import { Button, ComboBox, InfoBar, NumberBox, ScrollViewer, StackPanel, TextBlock } from 'winuionweb'
import { useI18n } from 'winuionweb/runtime'
import { BadgeNotificationGlyph, BadgeNotificationManager, createShellApi, type ShellCapabilities } from 'winuionweb/system'
import ControlExample from '../../components/ControlExample.vue'
import { createPageState } from '../../utils/pageState'
import { getGalleryDesktopHost } from '../../utils/desktopHost'
import { badgeNotificationSamples } from './shellNotificationSamples'

const { t } = useI18n()
const { pageTheme } = createPageState('badgenotificationmanager')
const desktop = getGalleryDesktopHost()
const browserBadge = BadgeNotificationManager.Current
const shell = createShellApi(desktop)
const glyphNames = Object.values(BadgeNotificationGlyph)
const glyphLabels = computed(() => glyphNames.map(name => t('shell.badge.glyph.' + name)))
const glyphIndex = ref(1)
const glyph = computed(() => glyphNames[glyphIndex.value] ?? BadgeNotificationGlyph.Activity)
const caps = ref<ShellCapabilities | null>(null)
const loading = ref(Boolean(desktop))
const environment = computed(() => {
  if (!desktop) return browserBadge.IsSupported() ? 'web' : 'unsupported'
  if (caps.value?.BadgeGlyphs) return 'windows'
  if (desktop.Platform === 'win32') return 'winLegacy'
  if (desktop.Platform === 'darwin') return 'mac'
  return 'linux'
})
const countSupported = computed(() => desktop ? caps.value?.Badges === true : browserBadge.IsSupported())
const dotSupported = computed(() => desktop ? countSupported.value && caps.value?.BadgeDot === true : countSupported.value)
const glyphsSupported = computed(() => caps.value?.BadgeGlyphs === true)
const showDotDemo = computed(() =>
  dotSupported.value || (!glyphsSupported.value && desktop?.Platform !== 'win32')
)

function sampleHeading(index: number) {
  if (index === 0) return t('shell.badge.countHeading')
  return t(glyphsSupported.value ? 'shell.badge.glyphHeading' : 'shell.badge.dotHeading')
}

const count = ref(5)
const validCount = computed(() => Number.isSafeInteger(count.value) && count.value > 0 && count.value <= 0xffffffff)
const busy = ref(false)
const results = reactive<Record<number, string>>({})
const activeMode = ref<'count' | 'glyph' | 'dot' | null>(null)
let pending: 'count' | 'glyph' | null = null
function drainPreview() {
  if (busy.value || !pending) return
  const operation = pending
  pending = null
  if (activeMode.value === operation) void apply(operation === 'count' ? 0 : 1, operation)
}
function preview(operation: 'count' | 'glyph') {
  if (!desktop || activeMode.value !== operation) return
  pending = operation
  drainPreview()
}
watch(count, () => preview('count'))
watch(glyph, () => preview('glyph'))
const inAppWindow = () => ['standalone', 'window-controls-overlay', 'minimal-ui', 'fullscreen']
  .some(mode => matchMedia('(display-mode: ' + mode + ')').matches)

onMounted(async () => {
  if (!desktop) return
  try { caps.value = await shell.GetCapabilitiesAsync() }
  catch { caps.value = null }
  finally { loading.value = false }
})

async function apply(index: number, operation: 'count' | 'dot' | 'glyph' | 'clear') {
  if (busy.value || !countSupported.value || (operation === 'count' && !validCount.value) ||
      (operation === 'dot' && !dotSupported.value) || (operation === 'glyph' && !glyphsSupported.value)) return
  busy.value = true
  delete results[1 - index]
  try {
    const clearing = operation === 'clear' || (operation === 'glyph' && glyph.value === 'None')
    let success: boolean
    switch (operation) {
      case 'glyph':
        success = await shell.SetBadgeAsGlyph(glyph.value)
        break
      case 'clear':
        success = await shell.ClearBadge()
        break
      case 'count':
        success = await shell.SetBadgeAsCount(count.value)
        break
      case 'dot':
        success = await shell.SetBadgeAsDot()
        break
    }
    if (success && desktop) activeMode.value = operation === 'clear' || clearing ? null : operation

    let result = 'set'
    if (!success) result = desktop ? 'hostUnavailable' : 'unsupported'
    else if (!desktop && !inAppWindow()) result = 'install'
    else if (clearing) result = 'clear'
    results[index] = t('shell.badge.result.' + result)
  } catch {
    results[index] = t('shell.badge.result.failed')
  } finally {
    busy.value = false
    drainPreview()
  }
}
</script>
