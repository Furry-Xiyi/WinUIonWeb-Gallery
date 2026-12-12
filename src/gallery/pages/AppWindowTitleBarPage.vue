<template>
  <ScrollViewer class="gallery-page-scroll" VerticalScrollMode="Auto" VerticalScrollBarVisibility="Auto">
    <StackPanel class="gallery-item-page app-window-title-bar-page">
      <RichTextBlock Margin="0,8,0,0" TextWrapping="Wrap"><Paragraph>
        <Run :Text="l('For the default title bar and basic scenarios, use the ', '对于默认标题栏和基本场景，请使用 ')" />
        <Hyperlink NavigateUri="#/titlebar"><Run Text="TitleBar" /></Hyperlink><Run :Text="l(' control.', ' 控件。')" />
      </Paragraph></RichTextBlock>
      <InfoBar IsOpen="True" IsClosable="False" :Severity="supported ? 'Informational' : 'Warning'" :Message="notice" />
      <ControlExample v-for="mode in modes" :key="mode" :HeaderText="heading(mode)" :Theme="pageTheme"
        :SampleDefinition="'AppWindowTitleBar/' + definitions[mode]" :Substitutions="substitutions(mode)">
        <ControlExample.Example>
          <StackPanel Spacing="8">
            <Button :data-titlebar-example="mode" :IsEnabled="supported && !opened[mode]" :Content="l('Show window','显示窗口')" @Click="show(mode)" />
            <TextBlock v-if="failed[mode]" :Text="l('Could not open or update the sample window.','无法打开或更新示例窗口。')" TextWrapping="Wrap" aria-live="polite" />
          </StackPanel>
        </ControlExample.Example>
        <ControlExample.Options>
          <Grid v-if="mode === 'titlebar-colors'" ColumnSpacing="16">
            <Grid.ColumnDefinitions><ColumnDefinition Width="Auto" /><ColumnDefinition Width="Auto" /><ColumnDefinition Width="Auto" /></Grid.ColumnDefinitions>
            <StackPanel v-for="group in colorGroups" :key="group.column" v-bind="{ 'Grid.Column': group.column }" Spacing="8">
              <StackPanel v-for="key in group.keys" :key="key" Spacing="8">
                <TextBlock :Text="l(key, colorNames[key])" TextWrapping="Wrap" />
                <SplitButton class="titlebar-color-selector" Margin="0,2,0,8" v-bind="{ 'AutomationProperties.Name': l(key, colorNames[key]) }" :IsEnabled="!supported || activeColors.includes(key)">
                  <Border :Background="colors[key]" Width="64" Height="32" Margin="-11,-6" CornerRadius="4,0,0,4" />
                  <SplitButton.Flyout>
                    <Flyout Placement="Bottom">
                      <ColorPicker :Color="colors[key]" ColorSpectrumShape="Ring" IsColorSliderVisible="True"
                        IsColorChannelTextInputVisible="False" IsHexInputVisible="False" IsMoreButtonVisible="False"
                        @update:Color="(value: string) => changeColor(key, value)" />
                    </Flyout>
                  </SplitButton.Flyout>
                </SplitButton>
              </StackPanel>
            </StackPanel>
            <AppBarSeparator Grid.Column="1" />
          </Grid>
          <StackPanel v-else-if="mode === 'titlebar-extend'" Spacing="8">
            <CheckBox Margin="0,0,0,12" :Content="l('Extend content into title bar','将内容延伸到标题栏')"
              IsChecked="{x:Bind extendsContent, Mode=TwoWay}" />
            <ComboBox Width="200" :Header="l('TitleBarHeightOption','标题栏高度')" :ItemsSource="heightLabels" SelectedIndex="{x:Bind heightIndex, Mode=TwoWay}" />
          </StackPanel>
          <ComboBox v-else Width="200" :Header="l('TitleBarTheme','标题栏主题')" :ItemsSource="themeLabels" SelectedIndex="{x:Bind themeIndex, Mode=TwoWay}" />
        </ControlExample.Options>
      </ControlExample>
    </StackPanel>
  </ScrollViewer>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, provide, reactive, ref, watch } from 'vue'
import { AppBarSeparator, Border, Button, CheckBox, ColorPicker, ComboBox, SplitButton, Flyout, Grid, Hyperlink, InfoBar, Paragraph, RichTextBlock, Run, ScrollViewer, StackPanel, TextBlock } from 'winuionweb'
import { useI18n, xamlScopeKey } from 'winuionweb/runtime'
import type { AppWindowSampleHost, AppWindowSampleOptions } from 'winuionweb/windowing'
import ControlExample from '../../components/ControlExample.vue'
import { getGalleryDesktopHost } from '../../utils/desktopHost'
import { createPageState } from '../../utils/pageState'

const { locale } = useI18n()
const l = (en: string, zh: string) => locale === 'zh-CN' ? zh : en
const { pageTheme } = createPageState('appwindowtitlebar')
const desktop = getGalleryDesktopHost() as (AppWindowSampleHost & { Platform: string }) | undefined
const supported = desktop?.Platform === 'win32' && typeof desktop.SubscribeAppWindowClosed === 'function'
const notice = computed(() => supported
  ? l('Changes affect actual sample windows. Electron does not expose caption-button colors for hover, pressed or inactive states. The extend option changes the content inset without replacing the window frame; the collapsed height is not supported.',
      '更改会作用于实际示例窗口。Electron 不提供标题栏按钮的悬停、按下和非活动状态颜色接口。延伸选项调整内容留白，不替换窗口边框；不支持折叠高度。')
  : l('This API is unavailable in the browser and requires the Windows desktop host.', '此 API 网页版无法实现，需要 Windows 桌面壳。'))

const modes = ['titlebar-colors','titlebar-extend','titlebar-theme'] as const
type Mode = typeof modes[number]
const definitions = { 'titlebar-colors':'AppwindowtitlebarColorCustomization.txt', 'titlebar-extend':'ExtendingContentAppwindowtitlebarArea.txt', 'titlebar-theme':'AppwindowtitlebarPreferredThemeHeight.txt' }
const headings = {
  'titlebar-colors': ['AppWindowTitleBar color customization','自定义 AppWindowTitleBar 颜色'],
  'titlebar-extend': ['Extending content into the AppWindowTitleBar area','将内容延伸到 AppWindowTitleBar 区域'],
  'titlebar-theme': ['AppWindowTitleBar preferred theme and height options','AppWindowTitleBar 首选主题和高度选项'],
} as const
const heading = (mode: Mode) => l(headings[mode][0], headings[mode][1])
const colors = reactive({
  BackgroundColor:'#F2F6FA', ForegroundColor:'#1E2933', ButtonBackgroundColor:'#3B82F6',
  ButtonForegroundColor:'#FFFFFF', ButtonHoverBackgroundColor:'#2563EB', ButtonHoverForegroundColor:'#FFFFFF',
  InactiveBackgroundColor:'#E5EAF0', InactiveForegroundColor:'#6B7280', ButtonInactiveBackgroundColor:'#CBD5E1',
  ButtonInactiveForegroundColor:'#475569', ButtonPressedBackgroundColor:'#1D4ED8', ButtonPressedForegroundColor:'#FFFFFF',
})
type ColorKey = keyof typeof colors
const colorNames: Record<ColorKey,string> = {
  BackgroundColor:'背景色', ForegroundColor:'前景色', ButtonBackgroundColor:'按钮背景色', ButtonForegroundColor:'按钮前景色',
  ButtonHoverBackgroundColor:'按钮悬停背景色', ButtonHoverForegroundColor:'按钮悬停前景色',
  InactiveBackgroundColor:'非活动背景色', InactiveForegroundColor:'非活动前景色',
  ButtonInactiveBackgroundColor:'按钮非活动背景色', ButtonInactiveForegroundColor:'按钮非活动前景色',
  ButtonPressedBackgroundColor:'按钮按下背景色', ButtonPressedForegroundColor:'按钮按下前景色',
}
const colorKeys = Object.keys(colors) as ColorKey[]
const activeColors: ColorKey[] = ['BackgroundColor','ForegroundColor','ButtonBackgroundColor','ButtonForegroundColor','InactiveBackgroundColor','InactiveForegroundColor']
const colorGroups = [{ column:0, keys:colorKeys.slice(0,6) }, { column:2, keys:colorKeys.slice(6) }]
function changeColor(key: ColorKey, value: string) {
  if (/^#[0-9a-f]{6}$/i.test(value)) colors[key] = value
}
const extendsContent = ref(true)
const heightIndex = ref(0)
const themeIndex = ref(1)
provide(xamlScopeKey, { extendsContent, heightIndex, themeIndex })
const heightChoices = ['Standard','Tall','Collapsed'] as const
const themeChoices = ['Legacy','UseDefaultAppMode','Light','Dark'] as const
const heightLabels = computed(() => [l('Standard','标准'),l('Tall','加高'),l('Collapsed','折叠')])
const themeLabels = computed(() => [l('Legacy','旧版主题'),l('UseDefaultAppMode','跟随系统应用模式'),l('Light','浅色'),l('Dark','深色')])
const height = computed(() => heightChoices[heightIndex.value] ?? 'Standard')
const theme = computed(() => themeChoices[themeIndex.value] ?? 'UseDefaultAppMode')
const opened = reactive<Partial<Record<Mode,boolean>>>({})
const failed = reactive<Partial<Record<Mode,boolean>>>({})
const stop = desktop?.SubscribeAppWindowClosed?.(mode => {
  if (modes.includes(mode as Mode)) opened[mode as Mode] = false
})
onBeforeUnmount(() => stop?.())
const descriptions = {
  'titlebar-colors': ['This is a sample window to demonstrate AppWindowTitleBar color customization.','此窗口用于演示 AppWindowTitleBar 颜色自定义。'],
  'titlebar-extend': ['This is a sample window to demonstrate content extending into the title bar area and title bar height options.','此窗口用于演示将内容延伸到标题栏区域及设置标题栏高度。'],
  'titlebar-theme': ['This is a sample window to demonstrate AppWindowTitleBar theme customization.','此窗口用于演示 AppWindowTitleBar 主题自定义。'],
} as const
function payload(mode: Mode): AppWindowSampleOptions {
  const base = { Title:heading(mode), Body:l(descriptions[mode][0], descriptions[mode][1]), Close:l('Close','关闭'), Locale: locale === 'zh-CN' ? 'zh-CN' as const : 'en-US' as const }
  if (mode === 'titlebar-colors') return { ...base, Mode:mode, Colors:{ ...colors } }
  if (mode === 'titlebar-extend') return { ...base, Mode:mode, ExtendsContentIntoTitleBar:extendsContent.value, PreferredHeightOption:height.value }
  return { ...base, Mode:mode, PreferredTheme:theme.value }
}
async function show(mode: Mode) {
  if (!supported || opened[mode]) return
  opened[mode] = true
  failed[mode] = false
  try { if (await desktop?.ShowAppWindow?.(payload(mode))) return } catch { /* host closed */ }
  failed[mode] = true
  opened[mode] = false
}
async function update(mode: Mode) {
  if (!opened[mode]) return
  try { failed[mode] = !(await desktop?.UpdateAppWindows?.(payload(mode))) } catch { failed[mode] = true }
}
watch(colors, () => void update('titlebar-colors'))
watch([extendsContent,height], () => void update('titlebar-extend'))
watch(theme, () => void update('titlebar-theme'))
function substitutions(mode: Mode) {
  if (mode === 'titlebar-extend') return [{ Key:'ExtendsContentIntoTitleBar', Value:String(extendsContent.value) }, { Key:'TitleBarHeightOption', Value:height.value }]
  if (mode === 'titlebar-theme') return [{ Key:'PreferredTheme',Value:theme.value }]
  return colorKeys.map(Key => ({ Key, Value:'255, ' + colors[Key].slice(1).match(/../g)!.map(n => parseInt(n,16)).join(', ') }))
}
</script>




