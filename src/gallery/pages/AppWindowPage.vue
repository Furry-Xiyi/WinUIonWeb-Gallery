<template>
  <ScrollViewer class="gallery-page-scroll" VerticalScrollBarVisibility="Auto" VerticalScrollMode="Auto">
    <StackPanel class="gallery-item-page app-window-page">
      <InfoBar IsOpen="True" IsClosable="False" :Severity="supported ? 'Informational' : 'Warning'"
        :Message="windowNotice" />
      <template v-for="mode in modes" :key="mode">
        <TextBlock v-if="mode === 'custom' || mode === 'overlapped'" Margin="0,16,0,-16" Style="{StaticResource SubtitleTextBlockStyle}"
          :Text="t('appwindow.section.' + mode)" />
        <ControlExample :HeaderText="t('appwindow.heading.' + mode)" :Theme="pageTheme" :SampleDefinition="definitions[mode]" :Substitutions="substitutions(mode)">
          <ControlExample.Example>
            <StackPanel Spacing="8">
              <TextBlock v-if="mode !== 'custom' && mode !== 'center'" :Text="t('appwindow.body.' + mode)" TextWrapping="Wrap" />
              <InfoBar v-if="mode === 'overlapped'" IsOpen="True" IsClosable="False" Severity="Warning" :Message="t('appwindow.borderWarning')" />
              <Button :data-app-window-mode="mode" :IsEnabled="supported && !busy" :Content="openLabel(mode)" @Click="open(mode)" />
              <TextBlock v-if="statuses[mode]" :Text="statuses[mode]" TextWrapping="Wrap" aria-live="polite" />
            </StackPanel>
          </ControlExample.Example>
          <ControlExample.Options v-if="mode === 'custom' || mode === 'overlapped' || mode === 'limits' || mode === 'compact'">
            <StackPanel Spacing="8">
              <template v-if="mode === 'custom'">
                <TextBlock :Text="t('appwindow.title')" FontWeight="SemiBold" />
                <TextBox v-model:Text="title" :PlaceholderText="t('appwindow.title')" MaxLength="150" />
                <TextBlock :Text="t('appwindow.size')" FontWeight="SemiBold" />
                <StackPanel Orientation="Horizontal" Spacing="8">
                  <NumberBox v-model:Value="width" :Header="t('appwindow.width')" Width="126" Minimum="200" Maximum="1000" SpinButtonPlacementMode="Inline" SmallChange="10" LargeChange="100" />
                  <NumberBox v-model:Value="height" :Header="t('appwindow.height')" Width="126" Minimum="200" Maximum="700" SpinButtonPlacementMode="Inline" SmallChange="10" LargeChange="100" />
                </StackPanel>
                <TextBlock :Text="t('appwindow.position')" FontWeight="SemiBold" />
                <StackPanel Orientation="Horizontal" Spacing="8">
                  <NumberBox v-model:Value="x" Header="X" Width="126" Minimum="0" Maximum="800" SpinButtonPlacementMode="Inline" SmallChange="10" LargeChange="100" />
                  <NumberBox v-model:Value="y" Header="Y" Width="126" Minimum="0" Maximum="300" SpinButtonPlacementMode="Inline" SmallChange="10" LargeChange="100" />
                </StackPanel>
              </template>
              <template v-else-if="mode === 'overlapped'">
                <ToggleSwitch v-for="key in overlapKeys" :key="key" :Header="t('appwindow.option.'+key)"
                  :IsOn="overlap[key]" @Toggled="toggle(key, $event)" />
              </template>
              <template v-else-if="mode === 'limits'">
                <NumberBox v-for="key in limitKeys" :key="key" :Header="t('appwindow.option.'+key)"
                  v-model:Value="limits[key]" Minimum="200" Maximum="1600" Width="160" />
              </template>
              <template v-else>
                <ComboBox :Header="t('appwindow.initialSize')" Width="150" :ItemsSource="sizeLabels" SelectedIndex="{x:Bind sizeIndex, Mode=TwoWay}" />
                <TextBlock Width="250" TextWrapping="Wrap" :Text="t('appwindow.pipSize.' + size)" />
              </template>
            </StackPanel>
          </ControlExample.Options>
        </ControlExample>
      </template>
    </StackPanel>
  </ScrollViewer>
</template>
<script setup lang="ts">
import { computed, provide, reactive, ref, watch } from 'vue'
import { Button, ComboBox, InfoBar, NumberBox, ScrollViewer, StackPanel, TextBlock, TextBox, ToggleSwitch } from 'winuionweb'
import { useI18n, xamlScopeKey } from 'winuionweb/runtime'
import { createAppWindowApi, type AppWindowSampleMode, type AppWindowSampleOptions } from 'winuionweb/windowing'
import ControlExample from '../../components/ControlExample.vue'
import { getGalleryDesktopHost } from '../../utils/desktopHost'
import { createPageState } from '../../utils/pageState'
const { t } = useI18n()
const { pageTheme } = createPageState('appwindow')
const desktop = getGalleryDesktopHost()
const api = createAppWindowApi(desktop)
const supported = api.IsSupported()
const definitions = {
  custom: 'AppWindow/CreatingCustomizingAppwindowWindow.txt',
  center: 'AppWindow/CenteringAppwindowScreenAvailable.txt',
  overlapped: 'AppWindow/AppwindowOverlapedpresenter.txt',
  limits: 'AppWindow/AppWindowSettingMinimumMaximumWidth.txt',
  modal: 'AppWindow/ModalWindowOverlappedpresenterAppwindow.txt',
  fullscreen: 'AppWindow/AppwindowFullscreenpresenter.txt',
  compact: 'AppWindow/AppwindowCompactoverlaypresenter.txt',
} satisfies Record<AppWindowSampleMode, string>

const windowNotice = computed(() => {
  if (supported) return t('appwindow.native')
  return t(desktop ? 'appwindow.unsupported' : 'appwindow.web')
})

function openLabel(mode: AppWindowSampleMode) {
  switch (mode) {
    case 'center':
    case 'modal':
    case 'fullscreen':
    case 'compact':
      return t('appwindow.open.' + mode)
    default:
      return t('appwindow.open')
  }
}
const modes = ['custom','center','overlapped','limits','modal','fullscreen','compact'] as const
const title = ref(t('appwindow.defaultTitle'))
const width = ref(800), height = ref(500), x = ref(50), y = ref(50)
const overlap = reactive({AlwaysOnTop:false,Maximizable:true,Minimizable:true,Resizable:true,Border:true,TitleBar:true})
const limits = reactive({MinWidth:400,MinHeight:400,MaxWidth:1000,MaxHeight:1000})
const overlapKeys = Object.keys(overlap) as (keyof typeof overlap)[]
const limitKeys = Object.keys(limits) as (keyof typeof limits)[]
const sizes = ['Small','Medium','Large'] as const
const sizeLabels = computed(() => sizes.map(key => t('appwindow.pip.' + key)))
const sizeIndex = ref(0)
provide(xamlScopeKey, { sizeIndex })
const size = computed(() => sizes[sizeIndex.value] ?? 'Small')
const busy = ref(false)
const statuses = reactive<Partial<Record<AppWindowSampleMode,string>>>({})
function sourceValues(mode: AppWindowSampleMode) {
  switch (mode) {
    case 'custom':
      return { WindowTitle: title.value, Width: width.value, Height: height.value, X: x.value, Y: y.value }
    case 'overlapped':
      return {
        IsAlwaysOnTop: overlap.AlwaysOnTop,
        IsMaximizable: overlap.Maximizable,
        IsMinimizable: overlap.Minimizable,
        IsResizable: overlap.Resizable,
        HasBorder: overlap.Border,
        HasTitleBar: overlap.TitleBar,
      }
    case 'limits':
      return limits
    case 'compact':
      return { InitialSize: size.value }
    default:
      return {}
  }
}

function substitutions(mode: AppWindowSampleMode) {
  return Object.entries(sourceValues(mode)).map(([Key, value]) => ({ Key, Value: String(value) }))
}

function toggle(key: keyof typeof overlap, sender: { IsOn?: boolean }) {
  overlap[key] = sender.IsOn === true
  if (key === 'Border' && !overlap.Border) overlap.TitleBar = false
  if (key === 'TitleBar' && overlap.TitleBar) overlap.Border = true
}
function buildOptions(mode: AppWindowSampleMode): AppWindowSampleOptions {
  const locale = document.documentElement.lang.startsWith('zh') ? 'zh-CN' : 'en-US'
  const common = { Title: mode === 'custom' ? title.value.trim() || t('appwindow.defaultTitle') : t('appwindow.heading.'+mode),
    Body: t('appwindow.child.'+mode), Close: t('appwindow.close'), Locale:locale } as const
  switch (mode) {
    case 'custom':
      return {
        ...common, Mode: mode,
        Width: Math.round(width.value), Height: Math.round(height.value),
        X: Math.round(x.value), Y: Math.round(y.value),
      }
    case 'overlapped':
      return { ...common, Mode: mode, ...overlap }
    case 'limits':
      return {
        ...common, Mode: mode,
        MinWidth: Math.round(limits.MinWidth), MinHeight: Math.round(limits.MinHeight),
        MaxWidth: Math.round(limits.MaxWidth), MaxHeight: Math.round(limits.MaxHeight),
      }
    case 'compact':
      return { ...common, Mode: mode, Size: size.value }
    default:
      return { ...common, Mode: mode }
  }
}
// Reuse the same options for initial creation and in-place host updates.
const liveModes = ['custom','overlapped','limits','compact'] as const
for (const mode of liveModes) {
  watch(() => buildOptions(mode), options => {
    if (supported) void api.UpdateAsync(options).catch(() => {})
  }, { flush: 'post' })
}
async function open(mode: AppWindowSampleMode) {
  if (!supported || busy.value) return
  statuses[mode] = undefined
  busy.value = true
  try { if (!await api.ShowAsync(buildOptions(mode))) statuses[mode] = t('appwindow.failed') }
  catch { statuses[mode] = t('appwindow.failed') }
  finally { busy.value = false }
}
</script>
