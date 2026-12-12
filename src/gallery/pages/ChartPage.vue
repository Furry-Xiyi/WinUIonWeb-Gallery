<script setup lang="ts">
import { computed, reactive, ref } from 'vue'
import { Button, CategoryAxis, Chart, CheckBox, ComboBox, CopyFeedbackIcon, FontIcon, LinearAxis, LineSeries, Page, Samples, ScrollViewer, Slider, StackPanel, TextBlock, ToggleButton, ToggleSwitch } from 'winuionweb'
import type { ChartAxis, ChartDash, ChartMarker, ChartSeries, GridLines } from 'winuionweb'
import { useI18n } from 'winuionweb/runtime'
import { writeClipboardText } from 'winuionweb/system'
import ControlExample from '../../components/ControlExampleBase.vue'
import SampleCodePresenter from '../../components/SampleCodePresenter.vue'
import { createPageState } from '../../utils/pageState'
import basic from '../samples/Chart/BasicLineChart.txt?raw'
import bar from '../samples/Chart/BarChart.txt?raw'
import axis from '../samples/Chart/AxisOptions.txt?raw'
import styled from '../samples/Chart/StyledSeries.txt?raw'
import markers from '../samples/Chart/LinesAndMarkers.txt?raw'
import time from '../samples/Chart/TimeSeries.txt?raw'
import live from '../samples/Chart/LiveObservableSeries.txt?raw'

const { locale } = useI18n()
const zh = locale === 'zh-CN'
const l = (en: string, cn: string) => zh ? cn : en
const { isFavoriteState, pageTheme, toggleTheme, toggleFavorite } = createPageState('chart', { inheritTheme: true })
const month = zh ? ['一月', '二月', '三月', '四月', '五月', '六月'] : ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun']
const days = zh ? ['周一', '周二', '周三', '周四', '周五', '周六', '周日'] : ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
const regions = zh ? ['北部', '南部', '东部', '西部'] : ['North', 'South', 'East', 'West']
const legend = ref(true), axes = ref(true), tickLabels = ref(true), tickMarks = ref(true)
const dataMarkers = ref(true), dataLabels = ref(true), thickness = ref(3)
const seriesVisible = reactive([true, true, true])
const times = ref([184, 179, 173, 171, 168])
const incoming = [176, 169, 181, 165, 172]
const next = ref(0)
function addSample() {
  times.value = [...times.value.slice(-7), incoming[next.value++ % incoming.length]]
}
const state = reactive({
  orientation: 'Vertical' as ChartSeries['Orientation'],
  sortKey: 'Index' as ChartAxis['SortKey'],
  sortOrder: 'Ascending' as ChartAxis['SortOrder'],
  gridLines: 'Major' as GridLines,
  dash: 'Solid' as ChartDash,
  marker: 'Circle' as ChartMarker,
  interval: 'Week' as ChartAxis['IntervalType'],
  format: 'month.abbreviated day',
})
type OptionKey = keyof typeof state
type Choice = { value: string; text: string }
function choices(values: string[], translated: string[] = values): Choice[] {
  return values.map((value, i) => ({ value, text: l(value, translated[i] ?? value) }))
}
const options: Record<OptionKey, { label: string; values: Choice[] }> = {
  orientation: { label: l('Orientation', '方向'), values: choices(['Vertical', 'Horizontal'], ['垂直', '水平']) },
  sortKey: { label: l('Sort by', '排序依据'), values: [{value: 'Index', text: l('Data order', '数据顺序')}, {value: 'Value', text: l('Value', '值')}] },
  sortOrder: { label: l('Sort order', '排序顺序'), values: choices(['Ascending', 'Descending'], ['升序', '降序']) },
  gridLines: { label: l('Grid lines', '网格线'), values: choices(['None', 'Major', 'Minor'], ['无', '主要', '次要']) },
  dash: { label: l('Stroke dash style', '描边虚线样式'), values: choices(['Solid', 'Dash', 'Dot', 'DashDot', 'DashDotDot'], ['实线', '虚线', '点线', '点划线', '双点划线']) },
  marker: { label: l('Marker shape', '标记形状'), values: choices(['Circle', 'Square', 'Diamond', 'Triangle', 'X', 'Plus', 'Asterisk', 'ShortDash', 'LongDash'], ['圆形', '正方形', '菱形', '三角形', '叉形', '加号', '星号', '短划线', '长划线']) },
  interval: { label: l('Tick interval', '刻度间隔'), values: choices(['Auto', 'Day', 'Week', 'Month'], ['自动', '天', '周', '月']) },
  format: { label: l('Tick label format', '刻度标签格式'), values: ['month day', 'month.abbreviated day', 'shortdate'].map((value, i) => ({ value, text: l(value, ['月和日', '月份缩写和日', '短日期'][i]) })) },
}
function select<Key extends OptionKey>(key: Key, value: string | undefined) {
  if (value) state[key] = value as typeof state[Key]
}
const linear = (Label: string, opts: Partial<ChartAxis> = {}): ChartAxis => ({ Type:'Linear', Label, GridLines:'Major', ...opts })
const category = (Label: string, opts: Partial<ChartAxis> = {}): ChartAxis => ({ Type:'Category', Label, ...opts })
const lineTitle = l('Create a line chart with axes and a legend', '创建带轴与图例的折线图')
const barTitle = l('Create a bar chart and sort its categories', '创建类别可排序的条形图')
const axisTitle = l('Configure axes', '自定义轴、刻度和网格线')
const styledTitle = l('Combine area, bar, and line series', '组合多个序列并设置样式')
const markerTitle = l('Customize lines, markers, and data labels', '自定义线条、标记和数据标签')
const timeTitle = l('Plot a time series', '使用日期时间轴绘制数据')
const liveTitle = l('Update a series data source', '用可观察数据源更新图表')
const raw = (sample: string) => sample.match(/(?:^|\n)--- xaml\r?\n([\s\S]*?)(?=\n--- |$)/)?.[1].trim() ?? ''
const csharp = (sample: string) => sample.match(/(?:^|\n)--- c(?:sharp|#)\r?\n([\s\S]*?)(?=\n--- |$)/)?.[1].trim() ?? ''
const source = (sample: string, substitutions: Record<string, string | number | boolean> = {}) =>
  raw(sample).replace(/\$\((\w+)\)/g, (full, key) => {
    const value = substitutions[key]
    return typeof value === 'boolean' ? value ? 'True' : 'False' : value == null ? full : String(value)
  })
const initXaml = `<Application.Resources>
    <ResourceDictionary>
        <ResourceDictionary.MergedDictionaries>
            <XamlControlsResources xmlns="using:Microsoft.UI.Xaml.Controls" />
            <XamlChartsResources xmlns="using:Microsoft.UI.Xaml.Controls.Charts" />
        </ResourceDictionary.MergedDictionaries>
    </ResourceDictionary>
</Application.Resources>`
const copied = ref(0)
async function copyResources() {
  try { await writeClipboardText(initXaml); copied.value++ } catch { /* browser clipboard blocked */ }
}
const cards = computed(() => {
  const axesOptions = { IsVisible: axes.value, ShowTickLabels: tickLabels.value, ShowTickMarks: tickMarks.value }
  const monthName = l('Month', '月份'), profit = l('Profit', '利润'), quarter = l('Quarter', '季度')
  const forecast = l('Forecast', '预测'), actual = l('Actual', '实际'), target = l('Target', '目标')
  return [
    { id:'line', title:lineTitle, sample:basic, source:source(basic, {ShowLegend:legend.value}),
      legend:legend.value, legendTitle:profit, axes:{x:category(monthName),y:linear(profit,{Minimum:0})},
      series:[{Type:'Line', Title:'2025', XAxis:'x', YAxis:'y', XValues:month, YValues:[18,26,33,39,47,52]}] },
    { id:'bar', title:barTitle, sample:bar, source:source(bar, {Orientation:state.orientation!, SortKey:state.sortKey!, SortOrder:state.sortOrder!}),
      select:['orientation','sortKey','sortOrder'],
      axes:{x:category(l('Region', '区域'), {SortKey:state.sortKey, SortOrder:state.sortOrder}),y:linear(l('Units sold', '销量'),{Minimum:0})},
      series:[{Type:'Bar', Orientation:state.orientation, XAxis:'x', YAxis:'y', XValues:regions, YValues:[42,38,51,47]}] },
    { id:'axes', title:axisTitle, sample:axis, source:source(axis, {GridLines:state.gridLines, IsVisible:axes.value, ShowTickLabels:tickLabels.value, ShowTickMarks:tickMarks.value}),
      select:['gridLines'],
      axes:{x:category(quarter, axesOptions), y:linear(l('Visitors (thousands)', '访客（千人）'), {...axesOptions, Minimum:0, Maximum:100, Spacing:20, GridLines:state.gridLines})},
      series:[{Type:'Line', XAxis:'x', YAxis:'y', XValues:['Q1','Q2','Q3','Q4'],YValues:[35,62,48,81]}] },
    { id:'styled', title:styledTitle, sample:styled, source:source(styled, {ForecastVisible:seriesVisible[0], ActualVisible:seriesVisible[1], TargetVisible:seriesVisible[2]}), legend:true,
      axes:{x:category(monthName), y:linear(l('Revenue', '营收'), {Minimum:0, Maximum:60, Spacing:10})},
      series:[
        {Type:'Area',Title:forecast, IsVisible:seriesVisible[0], XAxis:'x', YAxis:'y', XValues:month,YValues:[16,25,35,40,48,55], Stroke:'#0078d4',Fill:'#0078d44d'},
        {Type:'Bar',Title:actual, IsVisible:seriesVisible[1], XAxis:'x', YAxis:'y', XValues:month,YValues:[12,23,37,31,46,52],Fill:'#008575',ShowDataLabels:true},
        {Type:'Line',Title:target, IsVisible:seriesVisible[2], XAxis:'x', YAxis:'y', XValues:month,YValues:[20,25,40,40,50,50], Stroke:'#D13438',StrokeDashStyle:'Dash', ShowDataMarkers:true, MarkerShape:'Diamond',DataMarkerBrush:'#D13438'},
      ] },
    { id:'markers', title:markerTitle, sample:markers, source:source(markers,{StrokeDashStyle:state.dash, StrokeThickness:thickness.value, MarkerShape:state.marker, ShowDataMarkers:dataMarkers.value, ShowDataLabels:dataLabels.value}), select:['dash','marker'],
      axes:{x:category(l('Day','星期')),y:linear(l('Visits','访问量'), {Minimum:0})},
      series:[{Type:'Line',XAxis:'x',YAxis:'y',XValues:days,YValues:[120,135,128,172,150,98,110],
        StrokeThickness:thickness.value,DashStyle:state.dash,MarkerShape:state.marker,ShowDataMarkers:dataMarkers.value,ShowDataLabels:dataLabels.value,
        PointStyles:{3:{Label:l('Peak','峰值'),MarkerShape:'Diamond'}}}] },
    { id:'time', title:timeTitle, sample:time, source:source(time,{IntervalType:state.interval!,LabelFormat:state.format}), select:['interval','format'],
      axes:{x:{Type:'DateTime',Label:l('Reading date','读数日期'),Minimum:new Date('2026-07-27'),Maximum:new Date('2026-09-07'),IntervalType:state.interval,LabelFormat:state.format},y:linear(l('Temperature','温度'))},
      series:[{Type:'Line',XAxis:'x',YAxis:'y',XValues:['2026-08-03','2026-08-10','2026-08-17','2026-08-24','2026-08-31'],YValues:[72,76,74,79,77],ShowDataMarkers:true}] },
    { id:'live', title:liveTitle, sample:live, source:source(live),
      axes:{y:linear(l('Milliseconds','毫秒'), {Minimum:0})},
      series:[{Type:'Line',YAxis:'y',YValues:times.value,ShowDataMarkers:true}] },
  ] as { id:string; title:string; sample:string; source:string; select?:OptionKey[]; legend?:boolean; legendTitle?:string; axes:Record<string,ChartAxis>; series:ChartSeries[] }[]
})
</script>

<template>
  <Page>
    <ScrollViewer class="gallery-page-scroll" VerticalScrollBarVisibility="Auto" VerticalScrollMode="Auto">
      <StackPanel class="gallery-item-page">
        <StackPanel class="page-heading">
          <TextBlock class="page-header" :Text="l('Chart','图表')" />
          <TextBlock class="page-description" :Text="l('Visualize data with line, area, and bar series.','使用折线、面积和条形序列直观呈现数据。')" TextWrapping="WrapWholeWords" />
          <StackPanel class="page-header-actions" Orientation="Horizontal">
            <Button class="header-action" :aria-label="l('Toggle theme','切换主题')" :ToolTipService.ToolTip="l('Toggle theme','切换主题')" @click="toggleTheme">
              <FontIcon Glyph="&#xE706;" />
            </Button>
            <ToggleButton class="header-action" :IsChecked="isFavoriteState" :aria-label="isFavoriteState ? l('Remove from favorites','从收藏中移除') : l('Add to favorites','添加到收藏')" :ToolTipService.ToolTip="isFavoriteState ? l('Remove from favorites','从收藏中移除') : l('Add to favorites','添加到收藏')" @click="toggleFavorite">
              <FontIcon :Glyph="isFavoriteState ? '&#xE735;' : '&#xE734;'" />
            </ToggleButton>
          </StackPanel>
        </StackPanel>
        <StackPanel class="gallery-page-content" :Spacing="16">
          <TextBlock :Text="l('In native WinUI, add XamlChartsResources after XamlControlsResources in App.xaml. WinUI on Web supplies the chart resources through the control package.', '在原生 WinUI 中，请在 App.xaml 的 XamlControlsResources 后添加 XamlChartsResources。WinUI on Web 通过控件包提供图表资源。')" TextWrapping="Wrap" />
          <div class="chart-resource-code">
            <div class="chart-resource-source"><SampleCodePresenter :Code="initXaml" SampleType="XAML" /></div>
            <Button :aria-label="l('Copy','复制')" :ToolTipService.ToolTip="l('Copy','复制')" Style="{StaticResource SubtleButtonStyle}" class="chart-resource-copy" @click="copyResources">
              <CopyFeedbackIcon :sequence="copied" :size="16" />
            </Button>
          </div>
          <ControlExample v-for="card in cards" :key="card.id" :data-chart-example="card.id" :header-text="card.title" :theme="pageTheme"
            :xaml="card.source" :c-sharp="csharp(card.sample).replace(/\$\((IntervalType|LabelFormat)\)/g, (_, key) => key === 'IntervalType' ? state.interval ?? 'Week' : state.format)" HorizontalContentAlignment="Stretch">
            <template #example>
              <Chart v-if="card.id==='line'" :ShowLegend="legend" :LegendTitle="card.legendTitle" :Locale="locale" :AccessibleName="card.title">
                <Chart.Data>
                  <Samples Name="Month" :ItemsSource="month" />
                  <Samples Name="Profit" :ItemsSource="[18,26,33,39,47,52]" />
                </Chart.Data>
                <Chart.Axes>
                  <CategoryAxis Name="MonthX" :Label="l('Month','月份')" />
                  <LinearAxis Name="ProfitY" :Label="card.legendTitle" GridLines="Major" :Minimum="0" />
                </Chart.Axes>
                <LineSeries Title="2025" XAxis="MonthX" XValues="Month"
                  YAxis="ProfitY" YValues="Profit" />
              </Chart>
              <Chart v-else :Axes="card.axes" :Series="card.series" :ShowLegend="card.legend ?? false" :LegendTitle="card.legendTitle" :Locale="locale" :AccessibleName="card.title" />
            </template>
            <template #options>
              <StackPanel :Spacing="12">
                <ComboBox v-for="key in card.select" :key="key" :Header="options[key].label" :aria-label="options[key].label"
                  :ItemsSource="options[key].values" DisplayMemberPath="text" :SelectedIndex="options[key].values.findIndex(item => item.value === state[key])"
                  @SelectionChanged="(_sender: unknown, e: {AddedItems?:Choice[]}) => select(key,e.AddedItems?.[0]?.value)" />
                <ToggleSwitch v-if="card.id==='line'" :Header="l('Legend','图例')" v-model:IsOn="legend" :OffContent="l('Hidden','隐藏')" :OnContent="l('Visible','显示')" />
                <template v-if="card.id==='axes'">
                  <ToggleSwitch :Header="l('Axes','轴')" v-model:IsOn="axes" :OffContent="l('Hidden','隐藏')" :OnContent="l('Visible','显示')" />
                  <ToggleSwitch :Header="l('Tick labels','刻度标签')" v-model:IsOn="tickLabels" :OffContent="l('Hidden','隐藏')" :OnContent="l('Visible','显示')" />
                  <ToggleSwitch :Header="l('Tick marks','刻度线')" v-model:IsOn="tickMarks" :OffContent="l('Hidden','隐藏')" :OnContent="l('Visible','显示')" />
                </template>
                <template v-if="card.id==='styled'">
                  <CheckBox v-for="(title,i) in [l('Forecast','预测'),l('Actual','实际'),l('Target','目标')]" :key="title" :Content="title" v-model:IsChecked="seriesVisible[i]" />
                </template>
                <template v-if="card.id==='markers'">
                  <Slider :Header="l('Stroke thickness','描边粗细')" :Minimum="1" :Maximum="8" :StepFrequency="1" v-model:Value="thickness" />
                  <ToggleSwitch :Header="l('Data markers','数据标记')" v-model:IsOn="dataMarkers" :OffContent="l('Hidden','隐藏')" :OnContent="l('Visible','显示')" />
                  <ToggleSwitch :Header="l('Data labels','数据标签')" v-model:IsOn="dataLabels" :OffContent="l('Hidden','隐藏')" :OnContent="l('Visible','显示')" />
                </template>
                <template v-if="card.id==='live'">
                  <Button :Content="l('Add sample','添加样本')" @click="addSample" />
                  <TextBlock role="status" :Text="l(`Latest: ${times.at(-1)} ms (${times.length} samples)`, `最新：${times.at(-1)} 毫秒（${times.length} 个样本）`)" TextWrapping="Wrap" />
                </template>
              </StackPanel>
            </template>
          </ControlExample>
        </StackPanel>
      </StackPanel>
    </ScrollViewer>
  </Page>
</template>





<style scoped>
.chart-resource-code { display:grid; grid-template-columns:minmax(0,1fr) auto; align-items:start; padding:12px; border:1px solid var(--CardStrokeColorDefaultBrush); border-radius:8px; background:var(--CardBackgroundFillColorSecondaryBrush); }
.chart-resource-source { min-width:0; overflow:auto; }
.chart-resource-copy { width:32px; height:32px; }
</style>


