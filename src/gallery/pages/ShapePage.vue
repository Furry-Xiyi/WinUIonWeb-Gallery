<template>
  <ScrollViewer class="gallery-page-scroll" VerticalScrollBarVisibility="Auto" VerticalScrollMode="Auto">
    <StackPanel class="gallery-item-page shape-page">
      <ControlExample :HeaderText="labels.ellipse" SampleDefinition="Shape\ShapeEllipse.txt" :Theme="pageTheme"
        :Substitutions="substitutions(ellipse.height, ellipse.width, ellipse.stroke)">
        <ControlExample.Example>
          <Ellipse :Height="ellipse.height" :Width="ellipse.width" Fill="SteelBlue" Stroke="Black"
            :StrokeThickness="ellipse.stroke" />
        </ControlExample.Example>
        <ControlExample.Options>
          <StackPanel Width="220">
            <Slider :Header="labels.height" Minimum="100" Maximum="150" SmallChange="1" StepFrequency="0.5"
              IsFocusEngagementEnabled="False" v-model:Value="ellipse.height" />
            <Slider :Header="labels.width" Minimum="100" Maximum="150" SmallChange="1" StepFrequency="0.5"
              IsFocusEngagementEnabled="False" v-model:Value="ellipse.width" />
            <Slider :Header="labels.stroke" Minimum="2" Maximum="10" SmallChange="1" StepFrequency="0.5"
              IsFocusEngagementEnabled="False" v-model:Value="ellipse.stroke" />
          </StackPanel>
        </ControlExample.Options>
      </ControlExample>
      <ControlExample :HeaderText="labels.rectangle" SampleDefinition="Shape\ShapeRectangle.txt" :Theme="pageTheme"
        :Substitutions="substitutions(rectangle.height, rectangle.width, rectangle.stroke, rectangle.radiusY, rectangle.radiusX)">
        <ControlExample.Example>
          <Rectangle :Height="rectangle.height" :Width="rectangle.width" Fill="SteelBlue" Stroke="Black"
            :StrokeThickness="rectangle.stroke" :RadiusY="rectangle.radiusY" :RadiusX="rectangle.radiusX" />
        </ControlExample.Example>
        <ControlExample.Options>
          <StackPanel Width="220">
            <Slider :Header="labels.height" Minimum="100" Maximum="150" SmallChange="1" StepFrequency="0.5"
              IsFocusEngagementEnabled="False" v-model:Value="rectangle.height" />
            <Slider :Header="labels.width" Minimum="100" Maximum="150" SmallChange="1" StepFrequency="0.5"
              IsFocusEngagementEnabled="False" v-model:Value="rectangle.width" />
            <Slider :Header="labels.stroke" Minimum="2" Maximum="10" SmallChange="1" StepFrequency="0.5"
              IsFocusEngagementEnabled="False" v-model:Value="rectangle.stroke" />
            <Slider :Header="labels.radiusY" Minimum="0" Maximum="100" SmallChange="1" StepFrequency="0.5"
              IsFocusEngagementEnabled="False" v-model:Value="rectangle.radiusY" />
            <Slider :Header="labels.radiusX" Minimum="0" Maximum="100" SmallChange="1" StepFrequency="0.5"
              IsFocusEngagementEnabled="False" v-model:Value="rectangle.radiusX" />
          </StackPanel>
        </ControlExample.Options>
      </ControlExample>
      <ControlExample :HeaderText="labels.polygon" SampleDefinition="Shape\ShapePolygon.txt" :Theme="pageTheme"
        :Substitutions="substitutions(polygonStroke)">
        <ControlExample.Example>
          <Canvas Width="320" Height="200">
            <StackPanel>
              <TextBlock Margin="0,0,0,15" :Text="labels.description" TextWrapping="NoWrap" />
              <Polygon Fill="SteelBlue" Points="10,100 60,40 200,40 250,100"
                Stroke="Black" :StrokeThickness="polygonStroke" />
            </StackPanel>
            <TextBlock v-for="(point, index) in points" :key="point.text"
              v-bind="{ 'Canvas.Left': point.left, 'Canvas.Top': point.top }" Canvas.ZIndex="1"
              :Text="pointLabel(index + 1, point.text)" TextWrapping="NoWrap"
              :Visibility="showPoints ? 'Visible' : 'Collapsed'" />
          </Canvas>
        </ControlExample.Example>
        <ControlExample.Options>
          <StackPanel Width="220">
            <ToggleSwitch :Header="labels.showPoints" v-model:IsOn="showPoints" />
            <Slider :Header="labels.stroke" Minimum="2" Maximum="10" SmallChange="1" StepFrequency="0.5"
              IsFocusEngagementEnabled="False" v-model:Value="polygonStroke" />
          </StackPanel>
        </ControlExample.Options>
      </ControlExample>
    </StackPanel>
  </ScrollViewer>
</template>

<script setup lang="ts">
import { reactive, ref } from 'vue'
import { Canvas, Ellipse, Polygon, Rectangle, ScrollViewer, Slider, StackPanel, TextBlock, ToggleSwitch } from 'winuionweb'
import { useI18n } from 'winuionweb/runtime'
import ControlExample from '../../components/ControlExample.vue'
import { createPageState } from '../../utils/pageState'

const { locale } = useI18n()
const { pageTheme } = createPageState('shape')
const isChinese = locale === 'zh-CN'
const labels = isChinese ? {
  ellipse: '椭圆', rectangle: '矩形', polygon: '多边形', height: '高度', width: '宽度', stroke: '描边粗细',
  radiusY: 'Y 半径', radiusX: 'X 半径', showPoints: '显示顶点',
  description: '多边形由一系列相连的线段形成一个闭合形状。'
} : {
  ellipse: 'Ellipse', rectangle: 'Rectangle', polygon: 'Polygon', height: 'Height', width: 'Width', stroke: 'Stroke Thickness',
  radiusY: 'Radius Y', radiusX: 'Radius X', showPoints: 'Show points',
  description: 'A polygon is a connected series of lines that form a closed shape.'
}
const ellipse = reactive({ height: 100, width: 100, stroke: 2 })
const rectangle = reactive({ height: 100, width: 100, stroke: 2, radiusY: 0, radiusX: 0 })
const polygonStroke = ref(2)
const showPoints = ref(false)
const points = [
  { left: 0, top: 150, text: '10,100' },
  { left: 50, top: 40, text: '60,40' },
  { left: 200, top: 40, text: '200,40' },
  { left: 240, top: 150, text: '250,100' }
]
const pointLabel = (index: number, point: string) => isChinese ? `顶点 ${index}：(${point})` : `Point #${index}: (${point})`
const substitutions = (...values: number[]) => values.map((value, index) => ({ Key: `Slider${index + 1}`, Value: String(value) }))
</script>
