<script setup lang="ts">
import { computed, onBeforeUnmount, ref, shallowRef, unref, watch, type Ref } from 'vue'
import { Border, Button, Ellipse, Grid, InfoBar, Popup, RadioButtons, Rectangle, ScrollViewer, Slider, StackPanel, TextBlock } from 'winuionweb'
import { useI18n } from 'winuionweb/runtime'
import ControlExample from '../../components/ControlExample.vue'
import { createPageState } from '../../utils/pageState'

const { locale } = useI18n()
const local = (en: string, zh: string) => locale === 'zh-CN' ? zh : en
const { pageTheme } = createPageState('xamlcompinterop')
const damping = ref(2), period = ref(50)
const hoverScale = ref(1), linkedScale = ref(1), scales = ref([1, 1, 1, 1])
const diameter = ref(200), font = ref(12), margin = ref(0)
const offsets = computed(() => {
  const result = [0]
  for (let i = 1; i < scales.value.length; i++) {
    result.push(((scales.value[i - 1] ?? 1) - 1) * 50 + (result[i - 1] ?? 0) % (50 * i))
  }
  return result
})
const orbitHost = ref<{ Element?: HTMLElement }>()
const measuredDiameter = ref(200)
watch(orbitHost, (component, _, cleanup) => {
  const element = component?.Element
  if (!element) return
  const update = () => { measuredDiameter.value = element.clientWidth }
  const observer = new ResizeObserver(update)
  observer.observe(element)
  update()
  cleanup(() => observer.disconnect())
}, { flush: 'post' })

const popupTarget = ref<{ Element?: HTMLElement | Ref<HTMLElement | null> }>()
const popupAnchor = shallowRef<HTMLElement | null>(null)
const popupVisible = ref(false)
watch(popupTarget, (component, _, cleanup) => {
  const element = unref(component?.Element)
  if (!(element instanceof HTMLElement)) return
  popupAnchor.value = element
  const observer = new IntersectionObserver(([entry]) => { popupVisible.value = entry?.isIntersecting === true })
  observer.observe(element)
  cleanup(() => { observer.disconnect(); popupVisible.value = false; popupAnchor.value = null })
}, { flush: 'post' })
const frames = new Map<string, number>()
const velocities = new Map<string, number>()

// Period is the duration of one damped oscillation. Preserve the current
// position and velocity on rapid pointer reversals instead of restarting at rest.
function spring(key: string, from: number, write: (n: number) => void, hovered: boolean) {
  cancelAnimationFrame(frames.get(key) ?? 0)
  const target = hovered ? 1.5 : 1
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
  const velocity = velocities.get(key) ?? 0
  if (reduced || (Math.abs(target - from) < .0001 && Math.abs(velocity) < .0001)) {
    frames.delete(key); velocities.delete(key); write(target); return
  }
  const start = performance.now()
  const ratio = [.2, .4, .6, .8][damping.value] ?? .6
  const frequency = 2 * Math.PI / period.value
  const decayRate = ratio * frequency / Math.sqrt(1 - ratio * ratio)
  const displacement = from - target
  const sineWeight = (velocity + decayRate * displacement) / frequency
  function tick(now: number) {
    const elapsed = now - start
    const decay = Math.exp(-decayRate * elapsed)
    if (decay < .002) { frames.delete(key); velocities.delete(key); write(target); return }
    const sin = Math.sin(frequency * elapsed), cos = Math.cos(frequency * elapsed)
    const residual = displacement * cos + sineWeight * sin
    write(target + decay * residual)
    velocities.set(key, decay * (frequency * (-displacement * sin + sineWeight * cos) - decayRate * residual))
    frames.set(key, requestAnimationFrame(tick))
  }
  frames.set(key, requestAnimationFrame(tick))
}
function changeSingle(hover: boolean) { spring('single', hoverScale.value, n => hoverScale.value = n, hover) }
function changeLinked(hover: boolean) { spring('linked', linkedScale.value, n => linkedScale.value = n, hover) }
function changeStacked(index: number, hover: boolean) { spring('stacked' + index, scales.value[index] ?? 1, n => scales.value[index] = n, hover) }
function orbitStyle(index: number) {
  const radius = measuredDiameter.value / 2
  const theta = .02 * radius + (2 * Math.PI / 8) * index
  return { left: (radius + radius * Math.cos(theta)) + 'px', top: 'calc(50% + ' + (radius * Math.sin(theta)) + 'px)' }
}
onBeforeUnmount(() => frames.forEach(frame => cancelAnimationFrame(frame)))
</script>

<template>
  <ScrollViewer class="gallery-page-scroll" VerticalScrollBarVisibility="Auto" VerticalScrollMode="Auto">
    <StackPanel class="gallery-item-page animation-interop-page">
      <InfoBar IsOpen Severity="Informational" :Title="local('Web equivalent', '网页等效演示')"
        :Message="local('The native Composition animation objects are not available on the web; the examples reproduce their motion and layout relationships in the browser.', '网页无法直接使用原生 Composition 动画对象；这些示例在浏览器中复现其运动与布局联动。')" />
      <ControlExample :Theme="pageTheme" :HeaderText="local('Use a natural motion composition animation on a UIElement', '在 UIElement 上使用自然运动合成动画')" SampleDefinition="XamlCompInterop\XamlCompInteropNaturalMotionCompositionAnimation.txt">
        <ControlExample.Example>
          <StackPanel VerticalAlignment="Stretch">
            <TextBlock Margin="0,0,0,12" Style="{ThemeResource BodyTextBlockStyle}" :Text="local('Hover over the button to animate its scale.', '将指针悬停在按钮上，查看缩放动画。')" TextWrapping="WrapWholeWords" />
            <Grid Width="100" Height="50" HorizontalAlignment="Left" @pointerenter="changeSingle(true)" @pointerleave="changeSingle(false)">
              <Button class="interop-natural" :style="{ '--sample-transform': 'scale(' + hoverScale + ')' }" Width="100" Height="50" :Content="local('Item', '项目')"
                @focus="changeSingle(true)" @blur="changeSingle(false)" />
            </Grid>
          </StackPanel>
        </ControlExample.Example>
        <ControlExample.Options>
          <StackPanel>
            <RadioButtons :Header="local('Damping Ratio', '阻尼比')" :ItemsSource="['0.2', '0.4', '0.6', '0.8']" v-model:SelectedIndex="damping" />
            <Slider :Header="local('Period (in ms)', '周期（毫秒）')" Maximum="200" Minimum="25" StepFrequency="25" TickFrequency="25" v-model:Value="period" />
          </StackPanel>
        </ControlExample.Options>
      </ControlExample>
      <ControlExample :Theme="pageTheme" :HeaderText="local('ExpressionAnimation on an Ellipse element', '在椭圆元素上使用 ExpressionAnimation')" SampleDefinition="XamlCompInterop\XamlCompInteropExpressionanimationEllipseElement.txt">
        <ControlExample.Example>
          <StackPanel Height="200">
            <TextBlock Style="{ThemeResource BodyTextBlockStyle}" :Text="local('Hover over the square to animate its scale. Notice that the ellipse also animates.', '将指针悬停在正方形上。它缩放时，椭圆也会随之变化。')" TextWrapping="WrapWholeWords" />
            <TextBlock Margin="0,0,0,12" :Text="local('The scale of the circle is inversely related to the scale of the square.', '圆的缩放比例与正方形的缩放比例成反比。')" TextWrapping="WrapWholeWords" />
            <Grid VerticalAlignment="Top" class="interop-linked" ColumnDefinitions="*,*">
              <Grid class="interop-square" Grid.Column="0" Width="50" Height="50" HorizontalAlignment="Center" @pointerenter="changeLinked(true)" @pointerleave="changeLinked(false)" :style="{ '--sample-transform': 'scale(' + linkedScale + ')' }">
                <Rectangle Width="50" Height="50" Fill="{ThemeResource SystemAccentColor}" />
              </Grid>
              <Grid Grid.Column="1" HorizontalAlignment="Center" Width="50" Height="50" Margin="55,0">
                <Ellipse class="interop-circle" Width="50" Height="50" Fill="{ThemeResource SystemAccentColor}" HorizontalAlignment="Center"
                  :style="{ '--sample-transform': 'scale(' + (1 / linkedScale) + ')' }" />
              </Grid>
            </Grid>
          </StackPanel>
        </ControlExample.Example>
      </ControlExample>
      <ControlExample :Theme="pageTheme" :HeaderText="local('Driving several related animations together using ExpressionAnimation', '用 ExpressionAnimation 驱动多个关联动画')" SampleDefinition="XamlCompInterop\XamlCompInteropDrivingSeveralRelatedAnimations.txt">
        <ControlExample.Example>
          <StackPanel Margin="0,0,0,50">
            <TextBlock Style="{ThemeResource BodyTextBlockStyle}" :Text="local('Hover over any button to animate its scale. Notice that the other buttons move out of the way.', '将指针悬停在任意按钮上。按钮缩放时，下方按钮会移开。')" TextWrapping="WrapWholeWords" />
            <TextBlock Margin="0,0,0,12" :Text="local('Each button animates as a function of the previous button’s scale and translation.', '每个按钮的位移由前一个按钮的缩放比例和位移决定。')" TextWrapping="WrapWholeWords" />
            <Grid class="interop-stack-position" v-for="(scale, index) in scales" :key="index" Width="100" Height="50" Margin="5" HorizontalAlignment="Left"
              :style="{ '--sample-transform': 'translateY(' + offsets[index] + 'px)' }"
              @pointerenter="changeStacked(index, true)" @pointerleave="changeStacked(index, false)">
              <Button class="interop-stack-button" Width="100" Height="50" :Content="local('Item ', '项目 ') + (index + 1)" :style="{ '--sample-transform': 'scale(' + scale + ')' }"
                @focus="changeStacked(index, true)" @blur="changeStacked(index, false)" />
            </Grid>
          </StackPanel>
        </ControlExample.Example>
      </ControlExample>
      <ControlExample :Theme="pageTheme" :HeaderText="local('Reference ActualSize in ExpressionAnimations to make novel layouts based on size', '用 ActualSize 创建随尺寸变化的布局')" SampleDefinition="XamlCompInterop\XamlCompInteropReferenceActualsizeExpressionanimationsMake.txt">
        <ControlExample.Example>
          <Grid class="interop-orbit-outer">
            <Grid ref="orbitHost" class="interop-orbit" :Width="diameter" :Height="diameter" Margin="12" HorizontalAlignment="Center">
              <Button v-for="i in 8" :key="i" class="interop-orbit-button" :Content="local('Button', '按钮')"
                :aria-label="local('Button ', '按钮 ') + (i - 1)" :style="orbitStyle(i)" />
            </Grid>
          </Grid>
        </ControlExample.Example>
        <ControlExample.Options>
          <Slider MinWidth="150" :Header="local('Change radius', '改变半径')" Maximum="400" Minimum="200" v-model:Value="diameter" />
        </ControlExample.Options>
      </ControlExample>
      <ControlExample :Theme="pageTheme" :HeaderText="local('Reference ActualOffset and ActualSize in ExpressionAnimations to position elements relative to each other', '用 ActualOffset 和 ActualSize 定位关联元素')" SampleDefinition="XamlCompInterop\XamlCompInteropReferenceActualoffsetActualsizeExpressionanimations.txt">
        <ControlExample.Example>
          <StackPanel>
            <TextBlock Style="{ThemeResource BodyTextBlockStyle}" :Text="local('This sample positions a popup relative to a block of text that has variable layout size based on font size. Use the sliders to move and resize the text.', '弹出内容会跟随文本块的位置和大小。用滑块调整文本的位置和字号。')" TextWrapping="WrapWholeWords" />
            <Grid class="interop-offset" Margin="0,12,0,0" HorizontalAlignment="Left">
              <TextBlock ref="popupTarget" class="interop-offset-text" Width="300" :Margin="String(margin)" :FontSize="font"
                :Text="local('Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat. Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur. Excepteur sint occaecat cupidatat non proident, sunt in culpa qui officia deserunt mollit anim id est laborum.', '这是一段用于观察布局变化的示例文本。字号增大时，每行能容纳的文字会减少，文本块随之变高。调整边距可让文本块在容器中移动。右侧的标记会根据文本块的实际位置和大小保持垂直居中。')" TextWrapping="WrapWholeWords" />
              <Popup :IsOpen="popupVisible" :PlacementTarget="popupAnchor ?? undefined" DesiredPlacement="Right" :HorizontalOffset="5">
              <Border class="interop-offset-popup" MinWidth="50" MinHeight="50" MaxWidth="200" Padding="6" VerticalAlignment="Center"
                Background="{ThemeResource FlyoutBackgroundThemeBrush}" BorderBrush="{ThemeResource SystemControlForegroundChromeGrayBrush}" BorderThickness="2">
                <TextBlock Style="{ThemeResource CaptionTextBlockStyle}" VerticalAlignment="Center" :Text="local('I am always right aligned center to the target.', '我始终在目标的右侧垂直居中。')" TextWrapping="WrapWholeWords" />
              </Border>
              </Popup>
            </Grid>
          </StackPanel>
        </ControlExample.Example>
        <ControlExample.Options>
          <StackPanel MinWidth="150">
            <Slider :Header="local('Change font size', '改变字号')" Maximum="24" Minimum="12" v-model:Value="font" />
            <Slider :Header="local('Change text margin', '改变文本边距')" Maximum="100" v-model:Value="margin" />
          </StackPanel>
        </ControlExample.Options>
      </ControlExample>
    </StackPanel>
  </ScrollViewer>
</template>

<style scoped>
.animation-interop-page :deep(.interop-natural), .interop-square, .interop-circle, .interop-stack-position, .animation-interop-page :deep(.interop-stack-button) { transform: var(--sample-transform); }
.animation-interop-page :deep(.interop-natural), .interop-square, .interop-circle, .animation-interop-page :deep(.interop-stack-button) { transform-origin: 0 0; }
.interop-orbit { position: relative; max-inline-size: calc(100% - 68px); }
.interop-orbit :deep(.interop-orbit-button) { position: absolute; transform: translateY(-50%); }
.interop-offset { max-width: 100%; }
</style>
