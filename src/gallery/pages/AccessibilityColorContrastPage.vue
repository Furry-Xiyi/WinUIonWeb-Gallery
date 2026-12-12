<script setup lang="ts">
import { computed, ref } from 'vue'
import { Ellipse, FontIcon, Grid, Page, Rectangle, RichTextBlock, ScrollViewer, StackPanel, TextBlock } from 'winuionweb'
import { Hyperlink, LineBreak, Paragraph, Run, useI18n } from 'winuionweb/runtime'
import InlineColorPicker from '../components/AccessibilityInlineColorPicker.vue'
import ThemeWrapper from '../../components/ThemeWrapper.vue'
import { createPageState } from '../../utils/pageState'
const { locale } = useI18n()
const l=(en: string, zh: string)=>locale==='zh-CN'?zh:en
const { pageTheme } = createPageState('accessibilitycolorcontrast', { inheritTheme: true })
const fg = ref('#000000'), bg = ref('#FFFFFF')
const touched = ref(false)
function relativeLuminance(hex: string) {
  const linear = (byte: string) => {
    const c = parseInt(byte,16)/255
    return c <= .04045 ? c / 12.92 : ((c + .055) / 1.055) ** 2.4
  }
  return .2126 * linear(hex.slice(1,3)) + .7152 * linear(hex.slice(3,5)) + .0722 * linear(hex.slice(5,7))
}
const ratio = computed(() => {
  const a=relativeLuminance(fg.value), b=relativeLuminance(bg.value)
  return (Math.max(a,b)+.05)/(Math.min(a,b)+.05)
})
const ratioLabel=computed(()=>new Intl.NumberFormat(locale, { maximumFractionDigits:2, useGrouping:false }).format(ratio.value)+':1')
const thresholds = [
  [4.5,'Regular text','普通文本'],
  [3,'Large text (14 pt. bold or 18 pt. regular)','大文本（14 磅粗体或 18 磅常规）'],
  [3,'Graphical objects and UI components','图形对象和 UI 组件']
] as const
const example = computed(()=>l('The quick brown fox jumped over the lazy fox.','敏捷的棕色狐狸跳过了懒惰的狐狸。'))
function update(which: 'fg'|'bg', value: string) { (which==='fg'?fg:bg).value=value; touched.value=true }
</script>
<template>
  <Page>
    <ScrollViewer class="gallery-page-scroll" VerticalScrollBarVisibility="Auto" VerticalScrollMode="Auto">
      <StackPanel class="gallery-item-page"><StackPanel class="gallery-page-content" Spacing="12">
        <RichTextBlock>
          <Paragraph>
            <Run :Text="l('Accessibility is about building experiences that make your Windows application usable by people of all abilities. For more information about designing accessible apps: ','辅助功能旨在让不同能力的人都能使用你的 Windows 应用。有关无障碍应用设计的详细信息，请参阅：')" />
            <Hyperlink NavigateUri="https://learn.microsoft.com/windows/apps/design/accessibility/accessibility-overview"><Run :Text="l('Accessibility overview','辅助功能概述')" /></Hyperlink><Run Text="." /><LineBreak /><LineBreak />
            <Run :Text="l('To ensure optimal accessibility and usability, apps should strive to use high-contrast and easy-to-read color combinations for text and its background. Not only will this benefit users with lower visual acuity, but this will also ensure visibility and legibility under a wide range of lighting conditions, screens, and device settings.','为实现更好的无障碍性与易用性，应用中的文本和背景应采用对比鲜明、易于阅读的配色。这不仅有助于低视力用户，也能让内容在不同光线、屏幕和设备设置下保持清晰。')" />
            <LineBreak /><LineBreak />
            <Run :Text="l('Check out the ','使用 ')" /><Hyperlink NavigateUri="https://accessibilityinsights.io/"><Run Text="Accessibility Insights" /></Hyperlink>
            <Run :Text="l(' app to help you find and fix accessibility issues in your Windows apps.',' 可以查找并修复 Windows 应用中的辅助功能问题。')" />
          </Paragraph>
        </RichTextBlock>
        <TextBlock Margin="0,20,0,0" Style="{StaticResource SubtitleHeadingTextBlockStyle}" AutomationProperties.HeadingLevel="Level2" :Text="l('Color Contrast Checker','色彩对比检查器')" />
        <TextBlock Margin="0,0,0,10" Style="{ThemeResource BodyTextBlockStyle}" :Text="l('Use this tool to calculate the contrast ratio of two colors and measure them against the Web Content Accessibility Guidelines (WCAG).','用此工具计算两种颜色的对比度，并根据《网页内容无障碍指南》（WCAG）检查结果。')" TextWrapping="Wrap" />
        <ThemeWrapper class="contrast-layout" :theme="pageTheme">
          <Grid class="contrast-checker" Padding="8" ColumnSpacing="8" RowSpacing="8" RowDefinitions="Auto,Auto,Auto" ColumnDefinitions="Auto,Auto,Auto,*"
            Background="{ThemeResource CardBackgroundFillColorDefaultBrush}" BorderBrush="{ThemeResource CardStrokeColorDefaultBrush}" BorderThickness="1" CornerRadius="8">
            <InlineColorPicker Grid.RowSpan="2" :Header="l('Text Color','文本颜色')" :Color="fg" @update:Color="update('fg',$event)" />
            <InlineColorPicker Grid.RowSpan="2" Grid.Column="1" :Header="l('Background Color','背景颜色')" :Color="bg" @update:Color="update('bg',$event)" />
            <TextBlock Grid.Column="3" Margin="12,0,0,0" VerticalAlignment="Center" Style="{ThemeResource BodyStrongTextBlockStyle}" :Text="l('Contrast Ratio','对比度')" />
            <TextBlock Grid.Row="1" Grid.Column="3" Margin="12,-4,0,0" Style="{ThemeResource SubtitleTextBlockStyle}" class="contrast-ratio" role="status" aria-live="polite" :Text="ratioLabel" />
            <Grid Grid.Row="2" Grid.ColumnSpan="4" class="contrast-panels" MinHeight="300" Margin="12,0,12,12" ColumnDefinitions="*,*" CornerRadius="{StaticResource ControlCornerRadius}">
              <Grid Padding="8" Background="{ThemeResource ControlFillColorDefaultBrush}" ColumnSpacing="8" RowSpacing="16" RowDefinitions="*,*,*" ColumnDefinitions="Auto,Auto,*">
                <template v-for="([threshold,en,zh],i) in thresholds" :key="en">
                  <Grid v-bind="{ 'Grid.Row': i }" :Margin="i===2?'10,0,0,0':'12,0,0,0'" aria-hidden="true">
                    <Ellipse Width="30" Height="30" VerticalAlignment="Center" :Fill="ratio >= threshold ? (touched ? 'DarkGreen' : '{ThemeResource SystemFillColorSuccess}') : 'DarkRed'" />
                    <FontIcon Foreground="White" :Glyph="ratio >= threshold ? '\uE73E' : '\uE711'" />
                  </Grid>
                  <TextBlock v-bind="{ 'Grid.Row': i }" Grid.Column="1" Width="40" VerticalAlignment="Center" Style="{ThemeResource BodyStrongTextBlockStyle}" class="contrast-result"
                    :Text="ratio >= threshold ? l('Pass','通过') : l('Fail','未通过')" />
                  <StackPanel v-bind="{ 'Grid.Row': i }" Grid.Column="2" :Padding="i===2?'0,0,10,0':'0,0,12,0'" VerticalAlignment="Center">
                    <TextBlock FontWeight="Bold" :Text="l(en,zh)" TextWrapping="WrapWholeWords" />
                    <TextBlock :Text="l('Requires at least ','要求至少 ') + threshold + ':1'" TextWrapping="WrapWholeWords" />
                  </StackPanel>
                </template>
              </Grid>
              <Grid Grid.Column="1" Padding="8" :Background="bg" RowDefinitions="*,*,*">
                <TextBlock Padding="12,0,12,0" VerticalAlignment="Center" :Foreground="fg" :Text="example" TextWrapping="WrapWholeWords" />
                <StackPanel Grid.Row="1" Padding="12,0,12,0" VerticalAlignment="Center">
                  <TextBlock FontSize="14" FontWeight="Bold" :Foreground="fg" :Text="example" TextWrapping="WrapWholeWords" />
                  <TextBlock FontSize="18" :Foreground="fg" :Text="example" TextWrapping="WrapWholeWords" />
                </StackPanel>
                <StackPanel Grid.Row="2" Padding="12,0,12,0" VerticalAlignment="Center" Orientation="Horizontal" Spacing="8" aria-hidden="true">
                  <Grid><Rectangle Width="30" Height="30" :Fill="fg" RadiusX="4" RadiusY="4" /><FontIcon Foreground="White" Glyph="&#xE73E;" /></Grid>
                  <Grid><Rectangle Width="50" Height="30" :Fill="fg" RadiusX="15" RadiusY="50" /><Ellipse Width="15" Height="15" Margin="0,0,5,0" HorizontalAlignment="Right" VerticalAlignment="Center" Fill="White" /></Grid>
                  <FontIcon FontSize="20" :Foreground="fg" Glyph="&#xE735;" />
                </StackPanel>
              </Grid>
            </Grid>
          </Grid>
        </ThemeWrapper>
      </StackPanel></StackPanel>
    </ScrollViewer>
  </Page>
</template>
<style scoped>
.contrast-layout { container:contrast-layout / inline-size; min-width:0; }
.contrast-checker { container-type:inline-size; }
.contrast-result { width:auto !important; min-width:40px; }
@container (max-width: 425px) {
  .contrast-panels { grid-template-columns:minmax(0,1fr) !important; grid-template-rows:auto auto !important; }
  .contrast-panels > :deep(.win-grid) { grid-row:1 !important; grid-column:1 !important; min-height:145px; }
  .contrast-panels > :deep(.win-grid:nth-child(2)) { grid-row:2 !important; }
}
@container contrast-layout (max-width:560px) {
  .contrast-checker { grid-template-columns:minmax(0,1fr) minmax(0,1fr) !important; grid-template-rows:auto auto auto auto !important; }
  .contrast-checker > :deep(.inline-color-picker) { grid-row:1 !important; margin-left:0 !important; }
  .contrast-checker > :deep(.inline-color-picker:nth-child(2)) { grid-column:2 !important; }
  .contrast-checker > :deep(.win-text-block) { grid-column:1 / span 2 !important; grid-row:2 !important; }
  .contrast-checker > :deep(.contrast-ratio) { grid-row:3 !important; }
  .contrast-panels { grid-column:1 / span 2 !important; grid-row:4 !important; }
}
@container contrast-layout (max-width:440px) {
  .contrast-checker { grid-template-columns:minmax(0,1fr) !important; grid-template-rows:auto auto auto auto auto !important; }
  .contrast-checker > :deep(.inline-color-picker:nth-child(2)) { grid-column:1 !important; grid-row:2 !important; }
  .contrast-checker > :deep(.win-text-block) { grid-column:1 !important; grid-row:3 !important; }
  .contrast-checker > :deep(.contrast-ratio) { grid-row:4 !important; }
  .contrast-panels { grid-column:1 !important; grid-row:5 !important; }
}
</style>