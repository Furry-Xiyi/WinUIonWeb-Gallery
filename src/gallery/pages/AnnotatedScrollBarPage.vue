<script setup lang="ts">
import { computed, ref, watchEffect } from 'vue'
import { AnnotatedScrollBar, AnnotatedScrollBarLabel, Grid, ItemsRepeater, ScrollView, ScrollViewer, Slider, StackPanel, TextBlock } from 'winuionweb'
import type { AnnotatedScrollBarDetailLabelRequestedEventArgs, AnnotatedScrollPresenter } from 'winuionweb'
import { DataTemplate, UniformGridLayout, useI18n } from 'winuionweb/runtime'
import ControlExample from '../../components/ControlExample.vue'
import { createPageState } from '../../utils/pageState'

const { locale } = useI18n()
const tr = (english: string, chinese: string) => locale === 'zh-CN' ? chinese : english
const { pageTheme } = createPageState('annotatedscrollbar')
const maximumHeight = ref(500)
const annotatedScrollBar = ref<InstanceType<typeof AnnotatedScrollBar>>()
const scrollView = ref<InstanceType<typeof ScrollView>>()
const colors = [
  { english: 'Azure', chinese: '蔚蓝色', background: '#F0FFFF', count: 32, first: 0 },
  { english: 'Crimson', chinese: '深红色', background: '#DC143C', count: 50, first: 32 },
  { english: 'Cyan', chinese: '青色', background: '#00FFFF', count: 8, first: 82 },
  { english: 'Fuchsia', chinese: '品红色', background: '#FF00FF', count: 70, first: 90 },
  { english: 'Gold', chinese: '金色', background: '#FFD700', count: 90, first: 160 },
]
const colorCollection = colors.flatMap(color => Array.from({ length: color.count }, () => color.background))
const repeaterWidth = computed(() => Math.max(120, Number(scrollView.value?.ViewportWidth || 0) - 4))
const itemsPerRow = computed(() => Math.max(1, Math.floor(repeaterWidth.value / 120)))
const offsetOf = (index: number) => Math.floor(index / itemsPerRow.value) * 90
const labels = computed(() => colors.map(color => new AnnotatedScrollBarLabel(tr(color.english, color.chinese), offsetOf(color.first))))
watchEffect(onCleanup => {
  const presenter = scrollView.value?.ScrollPresenter as AnnotatedScrollPresenter | null | undefined
  const controller = annotatedScrollBar.value?.ScrollController
  if (!presenter || !controller) return
  presenter.VerticalScrollController = controller
  onCleanup(() => { if (presenter.VerticalScrollController === controller) presenter.VerticalScrollController = null })
})
function detailLabelRequested(_sender: unknown, args: AnnotatedScrollBarDetailLabelRequestedEventArgs) {
  const color = colors.find(item => args.ScrollOffset <= offsetOf(item.first + item.count - 1)) ?? colors[colors.length - 1]!
  args.Content = tr(color.english, color.chinese)
}
</script>

<template>
  <ScrollViewer class="gallery-page-scroll" VerticalScrollBarVisibility="Auto" VerticalScrollMode="Auto">
    <StackPanel class="gallery-item-page">
      <ControlExample :HeaderText="tr('AnnotatedScrollBar linked to a ScrollView.', '将带注释的滚动条连接到滚动视图。')"
        :Theme="pageTheme" SampleDefinition="AnnotatedScrollBar\AnnotatedscrollbarLinkedScrollview.txt">
        <ControlExample.Example>
          <Grid ColumnDefinitions="*, Auto" class="annotated-example-grid">
            <ScrollView ref="scrollView" Height="500" MaxWidth="800" MaxHeight="500" Background="LightGray" VerticalScrollBarVisibility="Hidden"
              :aria-label="tr('Color collection', '颜色集合')">
              <ItemsRepeater Margin="2" :ItemsSource="colorCollection" :Width="repeaterWidth">
                <ItemsRepeater.Layout>
                  <UniformGridLayout MinItemWidth="120" MinItemHeight="90" MaximumRowsOrColumns="{x:Bind itemsPerRow, Mode=OneWay}" />
                </ItemsRepeater.Layout>
                <ItemsRepeater.ItemTemplate>
                  <DataTemplate>
                    <Grid Width="112" Height="82" Margin="4" Background="{x:Bind}" CornerRadius="4" />
                  </DataTemplate>
                </ItemsRepeater.ItemTemplate>
              </ItemsRepeater>
            </ScrollView>
            <AnnotatedScrollBar ref="annotatedScrollBar" Grid.Column="1" :Height="maximumHeight" :MaxHeight="maximumHeight"
              Margin="4,0,48,0" HorizontalAlignment="Right" VerticalAlignment="Top" :Labels="labels"
              :aria-label="tr('Annotated ScrollBar', '带注释的滚动条')"
              :ScrollUpLabel="tr('Scroll up', '向上滚动')" :ScrollDownLabel="tr('Scroll down', '向下滚动')"
              @DetailLabelRequested="detailLabelRequested" />
          </Grid>
        </ControlExample.Example>
        <ControlExample.Options>
          <Grid MinWidth="200" RowDefinitions="Auto,Auto">
            <TextBlock VerticalAlignment="Center" TextWrapping="Wrap" :Text="tr('Changing the AnnotatedScrollBar height refreshes its Labels layout.', '调整带注释的滚动条高度会重新排列标签。')" />
            <Slider Grid.Row="1" Margin="0,10,0,0" :Header="tr('AnnotatedScrollBar maximum height:', '带注释的滚动条最大高度：')"
              Minimum="100" Maximum="500" v-model:Value="maximumHeight" />
          </Grid>
        </ControlExample.Options>
      </ControlExample>
    </StackPanel>
  </ScrollViewer>
</template>

<style scoped>
.annotated-example-grid { width: 100%; min-width: 0; }
</style>
