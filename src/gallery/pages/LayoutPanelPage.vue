<script setup lang="ts">
import { computed, provide, ref } from 'vue'
import { Border, LayoutPanel, RadioButtons, ScrollViewer, Slider, StackPanel, TextBlock } from 'winuionweb'
import { StackLayout, useI18n, xamlScopeKey } from 'winuionweb/runtime'
import ControlExample from '../../components/ControlExample.vue'
import { createPageState } from '../../utils/pageState'
import { FeaturedTileLayout } from '../components/FeaturedTileLayout'
import sample from '../samples/LayoutPanel/LayoutPanelCustomLayout.txt?raw'
import nativeCSharp from '../samples/LayoutPanel/FeaturedTileLayout.cs.txt?raw'

const { locale } = useI18n()
const l = (en: string, cn: string) => locale === 'zh-CN' ? cn : en
const { pageTheme } = createPageState('layoutpanel', { inheritTheme: true })
const selected = ref(0), spacing = ref(8)
provide(xamlScopeKey, { selected })
const layoutNames = [l('Featured tile','焦点磁贴'), l('Vertical stack','垂直堆叠')]
const panelNames = [
  l('Second','第二项'), l('Third (taller)','第三项（较高）'), l('Fourth','第四项'), l('Fifth','第五项'),
  l('Sixth (taller)','第六项（较高）'), l('Seventh','第七项'), l('Eighth','第八项'), l('Ninth (taller)','第九项（较高）'),
]
const sizes = [72,92,80,64,88,68,76,96]
const nativeCode = sample.match(/(?:^|\n)--- xaml\r?\n([\s\S]*?)(?=\n--- |$)/)?.[1].trim() ?? ''
const xaml = computed(() => nativeCode.replace('<layouts:FeaturedTileLayout Spacing="8"/>',
  selected.value === 0 ? `<layouts:FeaturedTileLayout Spacing="${spacing.value}"/>` : `<StackLayout Orientation="Vertical" Spacing="${spacing.value}"/>`))
</script>

<template>
  <ScrollViewer class="gallery-page-scroll" VerticalScrollBarVisibility="Auto" VerticalScrollMode="Auto">
    <StackPanel class="gallery-item-page">
      <ControlExample :HeaderText="l('Use a custom Layout with panel children','使用自定义布局排列面板子元素')"
        :Xaml="xaml" :CSharp="nativeCSharp" :Theme="pageTheme" HorizontalContentAlignment="Stretch">
        <ControlExample.Example>
          <LayoutPanel class="layout-panel-sample" MaxWidth="560" HorizontalAlignment="Stretch"
            BorderBrush="{ThemeResource CardStrokeColorDefaultBrush}" BorderThickness="1"
            CornerRadius="{StaticResource ControlCornerRadius}" Padding="12">
            <LayoutPanel.Layout>
              <FeaturedTileLayout v-if="selected===0" :Spacing="spacing" />
              <StackLayout v-else Orientation="Vertical" :Spacing="spacing" />
            </LayoutPanel.Layout>
            <Border Height="96" Padding="16" Background="{ThemeResource AccentFillColorDefaultBrush}" CornerRadius="{StaticResource ControlCornerRadius}">
              <StackPanel VerticalAlignment="Center">
                <TextBlock Foreground="{ThemeResource TextOnAccentFillColorPrimaryBrush}" Style="{StaticResource BodyStrongTextBlockStyle}" :Text="l('Featured item','焦点项目')" />
                <TextBlock Foreground="{ThemeResource TextOnAccentFillColorSecondaryBrush}" TextWrapping="Wrap"
                  :Text="l('The first child spans the available width.','第一个子元素横跨可用宽度。')" />
              </StackPanel>
            </Border>
            <Border v-for="(size,index) in sizes" :key="index" :Height="size" Padding="12"
              Background="{ThemeResource ControlFillColorDefaultBrush}" CornerRadius="{StaticResource ControlCornerRadius}">
              <TextBlock VerticalAlignment="Center" :Text="panelNames[index]" />
            </Border>
          </LayoutPanel>
        </ControlExample.Example>
        <ControlExample.Options>
          <StackPanel Width="220" MaxWidth="100%" Spacing="12">
            <RadioButtons :Header="l('Layout','布局')" :ItemsSource="layoutNames" SelectedIndex="{x:Bind selected, Mode=TwoWay}" />
            <Slider :Header="l('Spacing','间距')" Minimum="0" Maximum="24" SnapsTo="Ticks" StepFrequency="2" TickFrequency="2" v-model:Value="spacing" />
            <TextBlock :Text="l('LayoutPanel also applies its BorderBrush, BorderThickness, CornerRadius, and Padding around the layout.',
              'LayoutPanel 还会在布局外围应用 BorderBrush、BorderThickness、CornerRadius 和 Padding。')" TextWrapping="Wrap" />
          </StackPanel>
        </ControlExample.Options>
      </ControlExample>
    </StackPanel>
  </ScrollViewer>
</template>
