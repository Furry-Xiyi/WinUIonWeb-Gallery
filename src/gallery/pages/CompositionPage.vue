<script setup lang="ts">
import { ref } from 'vue'
import { Border, Ellipse, Grid, InfoBar, ScrollViewer, Slider, StackPanel, TextBlock } from 'winuionweb'
import { useI18n } from 'winuionweb/runtime'
import ControlExample from '../../components/ControlExample.vue'
import { createPageState } from '../../utils/pageState'

const { locale } = useI18n()
const local = (en: string, zh: string) => locale === 'zh-CN' ? zh : en
const { pageTheme } = createPageState('composition')
const translationX = ref(0), translationY = ref(0), rotation = ref(0)
const anchorX = ref(.5), anchorY = ref(.5)
const skew = ref(0), scale = ref(1), clipX = ref(0), clipY = ref(0)
</script>

<template>
  <ScrollViewer class="gallery-page-scroll" VerticalScrollBarVisibility="Auto" VerticalScrollMode="Auto">
    <StackPanel class="gallery-item-page composition-page">
      <InfoBar IsOpen Severity="Informational" :Title="local('Web equivalent', '网页等效演示')"
        :Message="local('These examples reproduce the behavior in the browser. Windows Composition APIs are not available on the web.', '示例在浏览器中复现相同行为。Windows Composition API 无法在网页中直接使用。')" />
      <ControlExample :Theme="pageTheme" :HeaderText="local('Get and transform the Visual backing a XAML element', '获取 XAML 元素的视觉对象')" SampleDefinition="Composition\CompositionGetElementVisual.txt">
        <ControlExample.Example>
          <Grid class="composition-motion-stage" Height="240" Width="100%">
            <Border class="composition-element" Width="160" Height="100" HorizontalAlignment="Center" VerticalAlignment="Center"
              Background="{ThemeResource AccentFillColorDefaultBrush}" CornerRadius="8" :style="{ '--sample-transform': 'translate(' + translationX + 'px,' + translationY + 'px) rotate(' + rotation + 'deg)' }">
              <TextBlock HorizontalAlignment="Center" VerticalAlignment="Center" Foreground="{ThemeResource TextOnAccentFillColorPrimaryBrush}" :Text="local('XAML element', 'XAML 元素')" />
            </Border>
          </Grid>
        </ControlExample.Example>
        <ControlExample.Options>
          <StackPanel MinWidth="180" Spacing="8">
            <Slider :Header="local('Translation X', 'X 轴平移')" Minimum="-80" Maximum="80" v-model:Value="translationX" />
            <Slider :Header="local('Translation Y', 'Y 轴平移')" Minimum="-50" Maximum="50" v-model:Value="translationY" />
            <Slider :Header="local('Rotation', '旋转')" Maximum="360" v-model:Value="rotation" />
          </StackPanel>
        </ControlExample.Options>
      </ControlExample>
      <ControlExample :Theme="pageTheme" :HeaderText="local('Attach a Composition child Visual and position it with AnchorPoint', '为 XAML 元素添加子视觉对象')" SampleDefinition="Composition\CompositionChildVisual.txt">
        <ControlExample.Example>
          <Grid class="composition-child-host" Height="220" MinWidth="280" CornerRadius="8" BorderThickness="1"
            Background="{ThemeResource CardBackgroundFillColorDefaultBrush}" BorderBrush="{ThemeResource CardStrokeColorDefaultBrush}">
            <TextBlock Margin="12" VerticalAlignment="Bottom" Foreground="{ThemeResource TextFillColorSecondaryBrush}" TextWrapping="Wrap"
              :Text="local('The child visual’s offset stays at the center of this host.', '子视觉对象的偏移位置始终保持在宿主的中心。')" />
            <Border class="composition-child" Width="80" Height="80" Background="#0078D4" IsHitTestVisible="False"
              :style="{ '--sample-transform': 'translate(' + (-anchorX * 80) + 'px,' + (-anchorY * 80) + 'px)' }" />
          </Grid>
        </ControlExample.Example>
        <ControlExample.Options>
          <StackPanel MinWidth="180" Spacing="8">
            <Slider :Header="local('AnchorPoint X', '锚点 X')" Maximum="1" StepFrequency="0.1" v-model:Value="anchorX" />
            <Slider :Header="local('AnchorPoint Y', '锚点 Y')" Maximum="1" StepFrequency="0.1" v-model:Value="anchorY" />
          </StackPanel>
        </ControlExample.Options>
      </ControlExample>
      <ControlExample :Theme="pageTheme" :HeaderText="local('Apply multiple transforms with TransformMatrix', '用矩阵变换视觉对象')" SampleDefinition="Composition\CompositionTransformMatrix.txt">
        <ControlExample.Example>
          <Grid class="composition-matrix-stage" Height="220" Width="100%">
            <Border class="composition-matrix" Width="170" Height="100" HorizontalAlignment="Center" VerticalAlignment="Center"
              Background="{ThemeResource AccentFillColorSecondaryBrush}" CornerRadius="8"
              :style="{ '--sample-transform': 'matrix(' + scale + ',0,' + Math.tan(skew * Math.PI / 180) + ',1,0,0)' }">
              <TextBlock HorizontalAlignment="Center" VerticalAlignment="Center" Foreground="{ThemeResource TextOnAccentFillColorPrimaryBrush}" Text="TransformMatrix" />
            </Border>
          </Grid>
        </ControlExample.Example>
        <ControlExample.Options>
          <StackPanel MinWidth="180" Spacing="8">
            <Slider :Header="local('Horizontal skew', '水平倾斜')" Minimum="-45" Maximum="45" v-model:Value="skew" />
            <Slider :Header="local('Horizontal scale', '水平缩放')" Minimum="0.5" Maximum="1.5" StepFrequency="0.1" v-model:Value="scale" />
          </StackPanel>
        </ControlExample.Options>
      </ControlExample>
      <ControlExample :Theme="pageTheme" :HeaderText="local('Clip a XAML element through its Composition Visual', '裁剪视觉对象')" SampleDefinition="Composition\CompositionClip.txt">
        <ControlExample.Example>
          <Grid Height="220">
            <Grid class="composition-clip" Width="240" Height="140" HorizontalAlignment="Center" VerticalAlignment="Center" Background="{ThemeResource AccentFillColorDefaultBrush}"
              :style="{ clipPath: 'inset(' + clipY + 'px ' + clipX + 'px)' }">
              <Ellipse Width="170" Height="170" HorizontalAlignment="Center" VerticalAlignment="Center" Fill="{ThemeResource LayerFillColorAltBrush}" />
              <TextBlock HorizontalAlignment="Center" VerticalAlignment="Center" Foreground="{ThemeResource TextFillColorPrimaryBrush}" :Text="local('Composition clip', '合成裁剪')" />
            </Grid>
          </Grid>
        </ControlExample.Example>
        <ControlExample.Options>
          <StackPanel MinWidth="180" Spacing="8">
            <Slider :Header="local('Left and right inset', '左右内缩')" Maximum="70" v-model:Value="clipX" />
            <Slider :Header="local('Top and bottom inset', '上下内缩')" Maximum="40" v-model:Value="clipY" />
          </StackPanel>
        </ControlExample.Options>
      </ControlExample>
    </StackPanel>
  </ScrollViewer>
</template>

<style scoped>
.composition-element, .composition-child, .composition-matrix { transform: var(--sample-transform); }
.composition-child-host { position: relative; }
.composition-element, .composition-matrix { transform-origin: 50% 50%; }
.composition-child { position: absolute; left: 50%; top: 50%; }
</style>
