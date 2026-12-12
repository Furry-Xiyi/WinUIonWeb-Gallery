<template>
  <Page>
    <ScrollViewer class="gallery-page-scroll" VerticalScrollBarVisibility="Auto" VerticalScrollMode="Auto">
      <StackPanel class="gallery-item-page">
        <StackPanel class="gallery-page-content easing-gallery-content">
          <RichTextBlock Style="{ThemeResource BodyRichTextBlockStyle}">
            <Paragraph v-for="instruction in instructions" :key="instruction">
              <Run :Text="instruction" />
            </Paragraph>
          </RichTextBlock>
          <ControlExample v-for="(sample, index) in samples" :key="sample.key"
            :SampleDefinition="'EasingFunction\\' + sample.key + '.txt'" :HeaderText="sample.heading" :Theme="pageTheme"
            :Substitutions="substitutions[index]" HorizontalContentAlignment="Stretch">
            <ControlExample.Example>
              <Grid>
                <Grid.ColumnDefinitions>
                  <ColumnDefinition Width="Auto" />
                  <ColumnDefinition Width="*" />
                </Grid.ColumnDefinitions>
                <Button :Content="labels.animate" :aria-label="sample.action" @Click="animate(index)" />
                <Border Grid.Column="1" class="easing-gallery-track" :ref="value => setTrack(index, value)"
                  HorizontalAlignment="Stretch" VerticalAlignment="Center" Height="50">
                  <Border Width="50" Height="50" HorizontalAlignment="Left" class="easing-gallery-rectangle">
                    <Rectangle Width="50" Height="50" Fill="{ThemeResource SystemAccentColor}" />
                  </Border>
                </Border>
              </Grid>
            </ControlExample.Example>
            <ControlExample.Options v-if="index > 0">
              <NumberBox v-if="index === 1 || index === 2" :Header="labels.exponent" :aria-label="index === 1 ? labels.accelExponent : labels.decelExponent"
                v-model:Value="exponents[index - 1]" />
              <StackPanel v-else>
                <ComboBox :PlaceholderText="labels.type" HorizontalAlignment="Stretch" :SelectedIndex="selectedFunction"
                  @SelectionChanged="(sender: { SelectedIndex: number }) => selectedFunction = Math.max(0, sender.SelectedIndex)">
                  <ComboBoxItem v-for="name in XamlEasingFunctions" :key="name" :Content="name" />
                </ComboBox>
                <RadioButtons :SelectedIndex="selectedMode" @SelectionChanged="(sender: { SelectedIndex: number }) => selectedMode = Math.max(0, sender.SelectedIndex)">
                  <RadioButton v-for="mode in modes" :key="mode" :Content="mode" />
                </RadioButtons>
              </StackPanel>
            </ControlExample.Options>
          </ControlExample>
        </StackPanel>
      </StackPanel>
    </ScrollViewer>
  </Page>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, ref, type ComponentPublicInstance } from 'vue'
import { Border, Button, ColumnDefinition, ComboBox, Grid, NumberBox, Page, RadioButton, RadioButtons, Rectangle, RichTextBlock, ScrollViewer, StackPanel } from 'winuionweb'
import { ComboBoxItem, Paragraph, Run, useI18n, evaluateXamlEasing, XamlEasingFunctions, type EasingMode } from 'winuionweb/runtime'
import ControlExample from '../../components/ControlExample.vue'
import { createPageState } from '../../utils/pageState'

defineOptions({ name:'EasingFunctionPage' })
const { locale } = useI18n()
const zh = locale === 'zh-CN'
const { pageTheme } = createPageState('easingfunction')
const labels = zh ? {animate:'播放动画',exponent:'指数',type:'缓动函数类型',accelExponent:'加速缓动指数',decelExponent:'减速缓动指数'} :
                    {animate:'Animate',exponent:'Exponent',type:'Easing type',accelExponent:'Accelerate easing exponent',decelExponent:'Decelerate easing exponent'}
const instructions = zh ? ['• 使用标准缓动函数为常规属性更改添加动画。','• 使用加速缓动函数让元素退出场景。','• 使用减速缓动函数让元素进入场景。'] :
  ['• Use the Standard easing function for animating general property changes.','• Use the Accelerate easing function to animate objects that are exiting the scene.','• Use the Decelerate easing function to animate objects that are entering the scene.']
const samples = [
  {key:'StandardEasingFunction', heading:zh?'标准缓动函数':'Standard Easing Function', action:zh?'使用标准缓动函数播放矩形动画':'Animate rectangle using Standard Easing Function'},
  {key:'AccelerateEasingFunction', heading:zh?'加速缓动函数':'Accelerate Easing Function', action:zh?'使用加速缓动函数播放矩形动画':'Animate rectangle using Accelerate Easing Function'},
  {key:'DecelerateEasingFunction', heading:zh?'减速缓动函数':'Decelerate Easing Function', action:zh?'使用减速缓动函数播放矩形动画':'Animate rectangle using Decelerate Easing Function'},
  {key:'OtherXamlEasingFunctions', heading:zh?'其他 XAML 缓动函数':'Other XAML Easing Functions', action:zh?'使用选定的缓动函数播放矩形动画':'Animate rectangle using an Easing Function'},
]
const exponents = ref([4.5,7])
const offsets = [0,0,0,0]
const selectedFunction = ref(0)
const selectedMode = ref(0)
const modes: readonly EasingMode[] = ['EaseOut','EaseIn','EaseInOut']
const tracks: (HTMLElement | null)[] = []
const running: number[] = []

const substitutions = computed(() => [[],
  [{Key:'AccelerateEasingExponent',Value:exponents.value[0],IsEnabled:true}],
  [{Key:'DecelerateEasingExponent',Value:exponents.value[1],IsEnabled:true}],
  [{Key:'EasingFunction',Value:XamlEasingFunctions[selectedFunction.value] ?? 'BackEase',IsEnabled:true}]
])
function setTrack(index: number, value: Element | ComponentPublicInstance | null) {
  const element = value && '$el' in value ? value.$el : value
  tracks[index] = element instanceof HTMLElement ? element : null
}
function animate(index: number) {
  cancelAnimationFrame(running[index] ?? 0)
  const element = tracks[index]?.querySelector<HTMLElement>('.easing-gallery-rectangle')
  if (!element) return
  const setOffset = (value: number) => {
    offsets[index] = value
    element.style.transform = 'translateX(' + value + 'px)'
  }
  const from = offsets[index] ?? 0
  const width = tracks[index]?.clientWidth ?? 250
  const origin = Number.parseFloat(getComputedStyle(element).left) || 0
  const to = from > 0 ? 0 : Math.max(0, Math.min(200, width - origin - 50))

  if (matchMedia('(prefers-reduced-motion: reduce)').matches) { setOffset(to); return }
  const name = index === 0 ? 'CircleEase' : index < 3 ? 'ExponentialEase' : XamlEasingFunctions[selectedFunction.value] ?? 'BackEase'
  const mode = index === 0 ? 'EaseInOut' : index === 1 ? 'EaseIn' : index === 2 ? 'EaseOut' : modes[selectedMode.value] ?? 'EaseOut'
  const exponent = index === 1 || index === 2 ? exponents.value[index - 1] : undefined
  const duration = index === 1 ? 150 : index === 2 ? 300 : 500
  const start = performance.now()
  const tick = (now: number) => {
    const progress = Math.max(0, Math.min(1, (now - start) / duration))
    setOffset(from + (to - from) * evaluateXamlEasing(name, mode, progress, exponent))
    if (progress < 1) running[index] = requestAnimationFrame(tick)
  }
  running[index] = requestAnimationFrame(tick)
}
onBeforeUnmount(() => running.forEach(cancelAnimationFrame))
</script>

<style scoped>
.easing-gallery-track { min-width: 0; overflow: clip; }
.easing-gallery-rectangle { position:relative; left:clamp(0px,calc(100% - 250px),125px); will-change:transform; }
</style>
