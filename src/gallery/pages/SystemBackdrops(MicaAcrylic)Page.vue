<template>
  <Page>
    <ScrollViewer class="gallery-page-scroll" VerticalScrollBarVisibility="Auto" VerticalScrollMode="Auto" HorizontalScrollBarVisibility="Disabled" HorizontalScrollMode="Disabled">
      <StackPanel class="gallery-item-page">
        <StackPanel class="page-heading">
          <TextBlock class="page-header" Text="{x:Bind Labels.title, Mode=OneWay}" />
          <TextBlock class="page-description" Text="{x:Bind Labels.description, Mode=OneWay}" TextWrapping="WrapWholeWords" />
          <StackPanel class="page-header-actions" Orientation="Horizontal" Spacing="4">
            <Button class="header-action" Click="toggleTheme" AutomationProperties.Name="{x:Bind Labels.toggleTheme, Mode=OneWay}" ToolTipService.ToolTip="{x:Bind Labels.toggleTheme, Mode=OneWay}"><FontIcon Glyph="&#xE706;" FontSize="16" /></Button>
            <ToggleButton class="header-action" IsChecked="{x:Bind isFavoriteState, Mode=OneWay}" Click="toggleFavorite" AutomationProperties.Name="{x:Bind FavoriteLabel, Mode=OneWay}" ToolTipService.ToolTip="{x:Bind FavoriteLabel, Mode=OneWay}"><FontIcon Glyph="{x:Bind FavoriteGlyph, Mode=OneWay}" FontSize="16" /></ToggleButton>
          </StackPanel>
        </StackPanel>
        <StackPanel class="gallery-page-content">
          <ControlExample :SampleDefinition="galleryAcrylicEnabled ? 'SystemBackdrops\\SystemBackdropsBackdropTypes.txt' : ''" :Xaml="MicaOnlyXaml" :CSharp="MicaOnlyCSharp" HeaderText="{x:Bind Labels.typesHeader, Mode=OneWay}" Theme="{x:Bind pageTheme, Mode=OneWay}">
            <ControlExample.Example>
              <StackPanel class="system-backdrop-example">
                <TextBlock TextWrapping="WrapWholeWords">
                  <Run Text="{x:Bind Labels.typesIntro, Mode=OneWay}" /><LineBreak />
                  <Run FontWeight="Bold" Text="{x:Bind Labels.micaName, Mode=OneWay}" /><Run Text="{x:Bind Labels.micaDescription, Mode=OneWay}" /><LineBreak />
                  <Run FontWeight="Bold" Text="{x:Bind Labels.micaAltName, Mode=OneWay}" /><Run Text="{x:Bind Labels.micaAltDescription, Mode=OneWay}" /><LineBreak />
                  <Run v-if="galleryAcrylicEnabled" FontWeight="Bold" Text="{x:Bind Labels.acrylicName, Mode=OneWay}" /><Run v-if="galleryAcrylicEnabled" Text="{x:Bind Labels.acrylicDescription, Mode=OneWay}" /><LineBreak v-if="galleryAcrylicEnabled" />
                  <Run v-if="galleryAcrylicEnabled" FontWeight="Bold" Text="{x:Bind Labels.acrylicThinName, Mode=OneWay}" /><Run v-if="galleryAcrylicEnabled" Text="{x:Bind Labels.acrylicThinDescription, Mode=OneWay}" /><LineBreak v-if="galleryAcrylicEnabled" /><LineBreak v-if="galleryAcrylicEnabled" />
                  <Run v-if="galleryAcrylicEnabled" FontWeight="Bold" Text="{x:Bind Labels.comparisonTitle, Mode=OneWay}" /><Run v-if="galleryAcrylicEnabled" Text="{x:Bind Labels.comparisonDescription, Mode=OneWay}" /><LineBreak v-if="galleryAcrylicEnabled" /><LineBreak v-if="galleryAcrylicEnabled" />
                  <Run v-if="galleryAcrylicEnabled" Text="{x:Bind Labels.apiIntro, Mode=OneWay}" /><LineBreak v-if="galleryAcrylicEnabled" />
                  <Run FontWeight="Bold" Text="{x:Bind Labels.apiSystemName, Mode=OneWay}" /><Run Text="{x:Bind Labels.apiSystemDescription, Mode=OneWay}" /><LineBreak />
                  <Run FontWeight="Bold" Text="{x:Bind Labels.apiMicaName, Mode=OneWay}" /><Run Text="{x:Bind Labels.apiMicaDescription, Mode=OneWay}" /><LineBreak />
                  <Run v-if="galleryAcrylicEnabled" FontWeight="Bold" Text="{x:Bind Labels.apiAcrylicName, Mode=OneWay}" /><Run v-if="galleryAcrylicEnabled" Text="{x:Bind Labels.apiAcrylicDescription, Mode=OneWay}" /><LineBreak v-if="galleryAcrylicEnabled" /><LineBreak v-if="galleryAcrylicEnabled" />
                  <Run v-if="galleryAcrylicEnabled" Text="{x:Bind Labels.requirements, Mode=OneWay}" />
                </TextBlock>
                <Button Margin="0,10,0,0" HorizontalAlignment="Left" Click="createBuiltInWindow_Click" Content="{x:Bind Labels.showWindow, Mode=OneWay}" />
              </StackPanel>
            </ControlExample.Example>
            <ControlExample.Output><TextBlock Text="{x:Bind BuiltInOutput, Mode=OneWay}" TextWrapping="WrapWholeWords" /></ControlExample.Output>
          </ControlExample>
          <ControlExample SampleDefinition="SystemBackdrops\SystemBackdropsMicacontroller.txt" HeaderText="{x:Bind Labels.micaHeader, Mode=OneWay}" Theme="{x:Bind pageTheme, Mode=OneWay}">
            <ControlExample.Example>
              <StackPanel class="system-backdrop-example">
                <TextBlock TextWrapping="WrapWholeWords">
                  <Run Text="{x:Bind Labels.micaControllerDescription, Mode=OneWay}" /><LineBreak /><LineBreak />
                  <Run Text="{x:Bind Labels.micaKindsIntro, Mode=OneWay}" /><LineBreak />
                  <Run FontWeight="Bold" Text="{x:Bind Labels.micaBaseName, Mode=OneWay}" /><Run Text="{x:Bind Labels.micaBaseDescription, Mode=OneWay}" /><LineBreak />
                  <Run FontWeight="Bold" Text="{x:Bind Labels.micaControllerAltName, Mode=OneWay}" /><Run Text="{x:Bind Labels.micaControllerAltDescription, Mode=OneWay}" /><LineBreak />
                </TextBlock>
                <Button Margin="0,10,0,0" HorizontalAlignment="Left" Click="createCustomMicaWindow_Click" Content="{x:Bind Labels.showWindow, Mode=OneWay}" />
              </StackPanel>
            </ControlExample.Example>
            <ControlExample.Output><TextBlock Text="{x:Bind MicaOutput, Mode=OneWay}" TextWrapping="WrapWholeWords" /></ControlExample.Output>
          </ControlExample>
          <ControlExample v-if="galleryAcrylicEnabled" SampleDefinition="SystemBackdrops\SystemBackdropsDesktopacryliccontroller.txt" HeaderText="{x:Bind Labels.acrylicHeader, Mode=OneWay}" Theme="{x:Bind pageTheme, Mode=OneWay}">
            <ControlExample.Example>
              <StackPanel class="system-backdrop-example">
                <TextBlock TextWrapping="WrapWholeWords">
                  <Run Text="{x:Bind Labels.acrylicControllerDescription, Mode=OneWay}" /><LineBreak /><LineBreak />
                  <Run Text="{x:Bind Labels.acrylicKindsIntro, Mode=OneWay}" /><LineBreak />
                  <Run FontWeight="Bold" Text="{x:Bind Labels.acrylicBaseName, Mode=OneWay}" /><Run Text="{x:Bind Labels.acrylicBaseDescription, Mode=OneWay}" /><LineBreak />
                  <Run FontWeight="Bold" Text="{x:Bind Labels.acrylicControllerThinName, Mode=OneWay}" /><Run Text="{x:Bind Labels.acrylicControllerThinDescription, Mode=OneWay}" /><LineBreak /><LineBreak />
                  <Run Text="{x:Bind Labels.acrylicControllerNote, Mode=OneWay}" />
                </TextBlock>
                <Button Margin="0,10,0,0" HorizontalAlignment="Left" Click="createCustomDesktopAcrylicWindow_Click" Content="{x:Bind Labels.showWindow, Mode=OneWay}" />
              </StackPanel>
            </ControlExample.Example>
            <ControlExample.Output><TextBlock Text="{x:Bind AcrylicOutput, Mode=OneWay}" TextWrapping="WrapWholeWords" /></ControlExample.Output>
          </ControlExample>
        </StackPanel>
      </StackPanel>
    </ScrollViewer>
  </Page>
</template>

<script setup lang="ts">
import { galleryAcrylicEnabled } from '../../utils/galleryMaterials'
import backdropTypesSource from '../samples/SystemBackdrops/SystemBackdropsBackdropTypes.txt?raw'
import { computed, inject, onBeforeUnmount, provide, ref, shallowReactive } from 'vue'
import { Button } from 'winuionweb'
import ControlExample from '../../components/ControlExample.vue'
import { FontIcon } from 'winuionweb'
import { Page } from 'winuionweb'
import { ScrollViewer } from 'winuionweb'
import { StackPanel } from 'winuionweb'
import { TextBlock } from 'winuionweb'
import { ToggleButton } from 'winuionweb'
import { Run, LineBreak } from 'winuionweb/runtime'
import { useI18n } from 'winuionweb/runtime'
import { createSystemBackdropWindow, type SystemBackdropWindowHandle, type SystemBackdropState } from 'winuionweb/runtime'
import { xamlNameScopeKey, xamlScopeKey } from 'winuionweb/runtime'
import { createGalleryBackdropAdapter } from '../../utils/windowsBackdrop'
import { createPageState } from '../../utils/pageState'
import { createSampleBackdrop } from '../samples/SystemBackdrops/useSystemBackdropSampleWindow'
import { mountSystemBackdropsWindow, type SampleBackdropType } from '../samples/SystemBackdrops/mountSystemBackdropsWindow'

const currentPage = inject<{ value: string }>('currentPage')
const { isFavoriteState, pageTheme, toggleTheme, toggleFavorite } = createPageState(currentPage?.value || 'systembackdrops')
const i18n = useI18n()
const { t } = i18n
const Labels = computed(() => ({
  title: t('catalog.item.systembackdrops.title'), description: t(galleryAcrylicEnabled ? 'catalog.item.systembackdrops.subtitle' : 'sample.systembackdrops.description-linux'), toggleTheme: t('gallery.page-header.toggle-theme'),
  typesHeader: t('sample.systembackdrops.types-header'), micaHeader: t('sample.systembackdrops.mica-header'), acrylicHeader: t('sample.systembackdrops.acrylic-header'), showWindow: t('sample.systembackdrops.show-window'),
  typesIntro: t('sample.systembackdrops.types-intro'), micaName: t('sample.systembackdrops.mica-name'), micaDescription: t('sample.systembackdrops.mica-description'), micaAltName: t('sample.systembackdrops.mica-alt-name'), micaAltDescription: t('sample.systembackdrops.mica-alt-description'),
  acrylicName: t('sample.systembackdrops.acrylic-name'), acrylicDescription: t('sample.systembackdrops.acrylic-description'), acrylicThinName: t('sample.systembackdrops.acrylic-thin-name'), acrylicThinDescription: t('sample.systembackdrops.acrylic-thin-description'),
  comparisonTitle: t('sample.systembackdrops.comparison-title'), comparisonDescription: t('sample.systembackdrops.comparison-description'), apiIntro: t('sample.systembackdrops.api-intro'),
  apiSystemName: t('sample.systembackdrops.api-system-name'), apiSystemDescription: t('sample.systembackdrops.api-system-description'), apiMicaName: t('sample.systembackdrops.api-mica-name'), apiMicaDescription: t('sample.systembackdrops.api-mica-description'), apiAcrylicName: t('sample.systembackdrops.api-acrylic-name'), apiAcrylicDescription: t('sample.systembackdrops.api-acrylic-description'), requirements: t('sample.systembackdrops.requirements'),
  micaControllerDescription: t('sample.systembackdrops.mica-controller-description'), micaKindsIntro: t('sample.systembackdrops.mica-kinds-intro'), micaBaseName: t('sample.systembackdrops.mica-base-name'), micaBaseDescription: t('sample.systembackdrops.mica-base-description'), micaControllerAltName: t('sample.systembackdrops.mica-controller-alt-name'), micaControllerAltDescription: t('sample.systembackdrops.mica-controller-alt-description'),
  acrylicControllerDescription: t('sample.systembackdrops.acrylic-controller-description'), acrylicKindsIntro: t('sample.systembackdrops.acrylic-kinds-intro'), acrylicBaseName: t('sample.systembackdrops.acrylic-base-name'), acrylicBaseDescription: t('sample.systembackdrops.acrylic-base-description'), acrylicControllerThinName: t('sample.systembackdrops.acrylic-controller-thin-name'), acrylicControllerThinDescription: t('sample.systembackdrops.acrylic-controller-thin-description'), acrylicControllerNote: t('sample.systembackdrops.acrylic-controller-note')
}))
const [micaXaml, micaCSharp] = backdropTypesSource.split(/--- xaml|--- c#/).slice(1)
const MicaOnlyXaml = galleryAcrylicEnabled ? '' : micaXaml.split('<!-- Acrylic -->')[0].trim()
const MicaOnlyCSharp = galleryAcrylicEnabled ? '' : micaCSharp.split('bool TrySetDesktopAcrylicBackdrop')[0].trim()
const FavoriteLabel = computed(() => t(isFavoriteState.value ? 'gallery.remove-favorite' : 'gallery.add-favorite'))
const FavoriteGlyph = computed(() => isFavoriteState.value ? '\uE735' : '\uE734')
const BuiltInOutput = ref('')
const MicaOutput = ref('')
const AcrylicOutput = ref('')
const outputSubscriptions = new Set<() => void>()
onBeforeUnmount(() => { outputSubscriptions.forEach(stop => stop()); outputSubscriptions.clear() })
const fallbackMessages: Partial<Record<NonNullable<SystemBackdropState['Reason']>, string>> = {
  Inactive: 'sample.systembackdrops.inactive',
  MaterialUnsupported: 'sample.systembackdrops.effect-unavailable',
  TransparencyDisabled: 'sample.systembackdrops.transparency-disabled',
  EnergySaver: 'sample.systembackdrops.energy-saver',
  HostError: 'sample.systembackdrops.operation-failed',
}
const openErrorMessages: Record<string, string> = {
  PopupBlocked: 'sample.systembackdrops.popup-blocked',
  HostUnavailable: 'sample.systembackdrops.window-unavailable',
}

function appliedMaterial(backdrop: SystemBackdropState['AppliedBackdrop']) {
  if (!backdrop) return 'none'
  if (backdrop.Type === 'DesktopAcrylic') return backdrop.Kind === 'Thin' ? 'acrylic-thin' : 'acrylic'
  return backdrop.Kind === 'BaseAlt' ? 'mica-alt' : 'mica'
}

const outputForState = (state: SystemBackdropState) => {
  if (state.Status === 'Closed') return t('sample.systembackdrops.closed')
  if (state.Status === 'HighContrast') return t('sample.systembackdrops.high-contrast')
  if (state.Status === 'Fallback') {
    const key = state.Reason && fallbackMessages[state.Reason]
    return t(key || (state.RequestedBackdrop?.Type === 'DesktopAcrylic' ? 'sample.systembackdrops.effect-unavailable' : 'sample.systembackdrops.native-unavailable'))
  }
  const material = appliedMaterial(state.AppliedBackdrop)
  return t('sample.systembackdrops.applied', { backdrop: t(`sample.systembackdrops.backdrop.${material}`) })
}
const samples = {
  builtIn: { output: BuiltInOutput, allowed: galleryAcrylicEnabled ? ['Mica', 'MicaAlt', 'Acrylic', 'None'] : ['Mica', 'MicaAlt', 'None'] },
  mica: { output: MicaOutput, allowed: ['Mica', 'MicaAlt', 'None'] },
  acrylic: { output: AcrylicOutput, allowed: ['Acrylic', 'AcrylicThin', 'None'] },
} satisfies Record<string, { output: typeof BuiltInOutput; allowed: SampleBackdropType[] }>

async function openSample(mode: keyof typeof samples) {
  if (mode === 'acrylic' && !galleryAcrylicEnabled) return
  const { output, allowed } = samples[mode]
  try {
    const handle = await createSystemBackdropWindow({
      title: t('sample.systembackdrops.window-title'),
      width: 640,
      height: 480,
      theme: 'Default',
      adapter: createGalleryBackdropAdapter(),
      backdrop: createSampleBackdrop(mode === 'acrylic' ? 'Acrylic' : 'Mica', mode === 'builtIn'),
      mountContent: (element: HTMLElement, windowHandle: SystemBackdropWindowHandle) =>
        mountSystemBackdropsWindow(element, windowHandle, allowed, i18n.locale, mode === 'builtIn'),
    })
    let unsubscribe: (() => void) | undefined
    unsubscribe = handle.Subscribe(state => {
      if (state.Status === 'Closed') {
        if (unsubscribe) { unsubscribe(); outputSubscriptions.delete(unsubscribe) }
        // Disposing the reload's previous connection does not close the popup.
        setTimeout(() => { if (handle.Window?.closed) output.value = outputForState(state) }, 100)
      } else output.value = outputForState(state)
    })
    if (handle.State.Status !== 'Closed') outputSubscriptions.add(unsubscribe)
  } catch (error) {
    const code = (error as { Code?: string })?.Code
    const key = code && openErrorMessages[code]
    output.value = t(key || 'sample.systembackdrops.window-failed')
  }
}
const createBuiltInWindow_Click = () => openSample('builtIn')
const createCustomMicaWindow_Click = () => openSample('mica')
const createCustomDesktopAcrylicWindow_Click = () => openSample('acrylic')
provide(xamlNameScopeKey, shallowReactive({}))
provide(xamlScopeKey, { Labels, FavoriteLabel, FavoriteGlyph, isFavoriteState, pageTheme, toggleTheme, toggleFavorite, BuiltInOutput, MicaOutput, AcrylicOutput, createBuiltInWindow_Click, createCustomMicaWindow_Click, createCustomDesktopAcrylicWindow_Click })
</script>

<style scoped>
:deep(.page-heading) { position: relative; min-width: 0; }
:deep(.page-header) { font-size: 28px; font-weight: 600; margin: 0 80px 8px 0; color: var(--text-primary); overflow-wrap: anywhere; }
:deep(.page-description) { color: var(--text-secondary); margin: 0 80px 16px 0; }
:deep(.page-header-actions) { position: absolute; top: 0; right: 0; }
:deep(.system-backdrop-example) { min-width: 0; max-width: 100%; }
:deep(.system-backdrop-example .win-textblock) { overflow-wrap: anywhere; }
</style>
