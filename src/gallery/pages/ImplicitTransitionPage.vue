<script setup lang="ts">
import { computed, reactive, ref } from 'vue'
import { Button, CheckBox, ContentPresenter, Grid, NumberBox, Page, Rectangle, ScrollViewer, StackPanel, TextBlock } from 'winuionweb'
import { useI18n } from 'winuionweb/runtime'
import ControlExample from '../../components/ControlExample.vue'
import ThemeWrapper from '../../components/ThemeWrapper.vue'
import { transitionSample } from '../samples/transitionSample'
import { createPageState } from '../../utils/pageState'
const { locale } = useI18n()
const { pageTheme } = createPageState('implicittransition', { inheritTheme: true })
const l = (en: string, zh: string) => locale === 'zh-CN' ? zh : en
const samples = [
  ['opacity', 'Automatically animate changes to Opacity', '自动为不透明度更改播放动画', 'ImplicitTransitionAutomaticallyAnimateChangesOpacity.txt'],
  ['rotation', 'Automatically animate changes to Rotation', '自动为旋转更改播放动画', 'ImplicitTransitionAutomaticallyAnimateChangesRotation.txt'],
  ['scale', 'Automatically animate changes to Scale', '自动为缩放更改播放动画', 'ImplicitTransitionAutomaticallyAnimateChangesScale.txt'],
  ['translation', 'Automatically animate changes to Translation', '自动为平移更改播放动画', 'ImplicitTransitionAutomaticallyAnimateChangesTranslation.txt'],
  ['brush', 'Implicitly animate when the Background changes', '为背景更改播放隐式动画', 'ImplicitTransitionImplicitlyAnimateBackgroundChanges.txt'],
  ['theme', 'Implicitly animate when the Grid\'s theme changes', '为网格主题更改播放隐式动画', 'ImplicitTransitionImplicitlyAnimateGridTheme.txt']
] as const
const input = reactive({ opacity: .5, rotation: 45, scale: 1, translation: 1 })
const position = reactive({ opacity: .5, rotation: 0, scale: 1, translation: 0 })
const axes = ['X', 'Y', 'Z'] as const
const components = reactive({ scale: { X: true, Y: true, Z: true }, translation: { X: true, Y: true, Z: true } })
const activeComponents = reactive({ scale: { ...components.scale }, translation: { ...components.translation } })
const brush = ref('Blue')
const theme = ref<'light' | 'dark'>('light')
const announcement = ref('')
type Key = keyof typeof input
function apply(key: Key, value = input[key]) {
  const number = Number.isFinite(value) ? value : 0
  if (key === 'scale' || key === 'translation') Object.assign(activeComponents[key], components[key])
  position[key] = number
  announcement.value = l('Value set to ', '已将数值设置为 ') + String(number)
}
function vector(kind: 'scale' | 'translation') {
  const value = position[kind]
  const properties = axes.map(axis => '--implicit-' + kind + axis.toLowerCase())
  return Object.fromEntries([
    ...properties.map(property => [property, kind === 'scale' ? String(value) : value + 'px']),
    ['transition-property', properties.filter((_, i) => activeComponents[kind][axes[i]!]).join(',') || 'none']
  ])
}
const scalarLabels = computed(() => ({
  opacity: [l('Opacity (0.0 to 1.0)', '不透明度（0.0 至 1.0）'), l('Set Opacity', '设置不透明度')],
  rotation: [l('Rotation (0.0 to 360.0)', '旋转（0.0 至 360.0）'), l('Set Rotation', '设置旋转')],
  scale: [l('Scale (0.0 to 5.0)', '缩放（0.0 至 5.0）'), l('Set custom scale', '设置自定义缩放')],
  translation: [l('Translation (0.0 to 200.0)', '平移（0.0 至 200.0）'), l('Set custom Translation', '设置自定义平移')]
}))
const presets = { scale: [.5, 1, 2], translation: [0, 100, 200] }
const codeName = { opacity: 'Opacity', rotation: 'Rotation', scale: 'Scale', translation: 'Translation' }
const isNumeric = (id: typeof samples[number][0]): id is Key => id in input
function substitutions(id: typeof samples[number][0]) {
  return isNumeric(id) ? [{ Key: codeName[id], Value: position[id], IsEnabled: true }] : []
}
</script>

<template>
  <Page>
    <ScrollViewer class="gallery-page-scroll" VerticalScrollBarVisibility="Auto" VerticalScrollMode="Auto">
      <StackPanel class="gallery-item-page">
        <StackPanel class="gallery-page-content">
          <ControlExample class="implicit-transition-example" v-for="[id, en, zh, filename] in samples" :key="id"
            :HeaderText="l(en, zh)" v-bind="transitionSample('ImplicitTransition/' + filename)" :SampleDefinition="'ImplicitTransition/' + filename" :Theme="pageTheme"
            :Substitutions="substitutions(id)" HorizontalContentAlignment="Stretch">
            <ControlExample.Example>
              <Rectangle v-if="id === 'opacity'" data-implicit-target="opacity" Width="50" Height="50" Margin="45,5,5,5" VerticalAlignment="Center"
                Fill="{ThemeResource SystemAccentColor}" :style="{ opacity: position.opacity }" />
              <Rectangle v-else-if="id === 'rotation'" data-implicit-target="rotation" Width="50" Height="50" Margin="45,5,5,5"
                VerticalAlignment="Center" Fill="linear-gradient(to bottom, LightGray, var(--SystemAccentColor))" :style="{ transform: 'rotate(' + position.rotation + 'deg)' }" />
              <ScrollViewer v-else-if="id === 'scale' || id === 'translation'" class="implicit-motion-preview"
                HorizontalScrollBarVisibility="Auto" HorizontalScrollMode="Auto" VerticalScrollBarVisibility="Disabled" VerticalScrollMode="Disabled"
                :aria-label="l('Animation preview','动画预览')">
                <Grid Width="300" MinWidth="300" Height="260" HorizontalAlignment="Left" VerticalAlignment="Top">
                  <Rectangle :data-implicit-target="id" Width="50" Height="50" Margin="45,5,5,5" HorizontalAlignment="Left"
                    VerticalAlignment="Top" Fill="{ThemeResource SystemAccentColor}" :style="vector(id)" />
                </Grid>
              </ScrollViewer>
              <ContentPresenter v-else-if="id === 'brush'" class="implicit-brush" Width="50" Height="50" Margin="45,5,5,5" VerticalAlignment="Top" HorizontalContentAlignment="Left" :Background="brush" />
              <ThemeWrapper v-else :theme="theme">
                <Grid class="implicit-theme" Width="300" MaxWidth="300" MinHeight="200" VerticalAlignment="Top"
                  Background="{ThemeResource SolidBackgroundFillColorBaseBrush}" BorderBrush="DimGray" BorderThickness="1">
                  <StackPanel Margin="12" Spacing="6">
                    <TextBlock Style="{ThemeResource SubtitleTextBlockStyle}" :Text="l('Lorem Ipsum','示例内容')" />
                    <TextBlock :Text="l('The background of this grid animates when the theme changes.', '主题更改时，此网格的背景会以动画过渡。')" TextWrapping="WrapWholeWords" />
                    <Button :Content="l('Action','操作')" HorizontalAlignment="Left" />
                    <CheckBox :Content="l('Option','选项')" />
                  </StackPanel>
                </Grid>
              </ThemeWrapper>
            </ControlExample.Example>
            <ControlExample.Options>
              <StackPanel v-if="isNumeric(id)">
                <template v-if="id === 'scale' || id === 'translation'">
                  <Button v-for="preset in presets[id]" :key="preset" Margin="5" HorizontalAlignment="Stretch"
                    :Content="l(id === 'scale' ? 'Set Scale to ' : 'Set Translation to ', id === 'scale' ? '将缩放设为 ' : '将平移设为 ') + '(' + Array(3).fill(id === 'scale' ? preset.toFixed(1) : preset).join(', ') + ')'"
                    @Click="apply(id, preset)" />
                  <TextBlock :Text="l('Components','分量')" />
                  <CheckBox v-for="axis in axes" :key="axis" :Content="l('Animate ', '动画应用到 ') + axis" v-model:IsChecked="components[id][axis]" />
                </template>
                <NumberBox Margin="5" :Header="scalarLabels[id][0]" :Minimum="0"
                  :Maximum="id === 'opacity' ? 1 : id === 'rotation' ? 360 : id === 'scale' ? 5 : 200"
                  v-model:Value="input[id]" @keyup.enter="apply(id)" />
                <Button Margin="5" HorizontalAlignment="Stretch" :Content="scalarLabels[id][1]" @Click="apply(id)" />
              </StackPanel>
              <Button v-else-if="id === 'brush'" :Content="l('Change Background Color','更改背景颜色')" @Click="brush = brush === 'Blue' ? 'Yellow' : 'Blue'" />
              <Button v-else VerticalAlignment="Top" :Content="l('Change Theme','更改主题')" @Click="theme = theme === 'light' ? 'dark' : 'light'" />
            </ControlExample.Options>
          </ControlExample>
          <TextBlock class="implicit-live" role="status" aria-live="polite" :Text="announcement" />
        </StackPanel>
      </StackPanel>
    </ScrollViewer>
  </Page>
</template>

<style>
@property --implicit-scalex { syntax:'<number>'; inherits:false; initial-value:1; }
@property --implicit-scaley { syntax:'<number>'; inherits:false; initial-value:1; }
@property --implicit-scalez { syntax:'<number>'; inherits:false; initial-value:1; }
@property --implicit-translationx { syntax:'<length>'; inherits:false; initial-value:0px; }
@property --implicit-translationy { syntax:'<length>'; inherits:false; initial-value:0px; }
@property --implicit-translationz { syntax:'<length>'; inherits:false; initial-value:0px; }
</style>
<style scoped>
.implicit-transition-example { margin-top:16px; }
[data-implicit-target] { transition-duration: 300ms; transition-timing-function: cubic-bezier(.8,0,.2,1); }
[data-implicit-target="opacity"] { transition-property: opacity; }
[data-implicit-target="rotation"] { transition-property: transform; }
[data-implicit-target="scale"] { transform: scale3d(var(--implicit-scalex), var(--implicit-scaley), var(--implicit-scalez)); transform-origin: 0 0; }
[data-implicit-target="translation"] { transform: translate3d(var(--implicit-translationx), var(--implicit-translationy), var(--implicit-translationz)); }
.implicit-brush, .implicit-theme { transition: background-color 150ms linear; }
.implicit-motion-preview { align-self:start; min-height:260px; }
.implicit-theme { max-width:min(300px, 100%) !important; }
.implicit-live { position:absolute; width:1px; height:1px; overflow:hidden; clip-path:inset(50%); }
@media (prefers-reduced-motion: reduce) {
  [data-implicit-target], .implicit-brush, .implicit-theme { transition-duration: 0ms; }
}
</style>
