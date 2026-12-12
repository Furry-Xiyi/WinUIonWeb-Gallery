<script setup lang="ts">
import { computed, ref } from 'vue'
import { Border, ComboBox, Ellipse, FontIcon, Grid, ListView, RadioButtons, RichTextBlock, ScrollViewer, StackPanel, SymbolIcon, TextBlock, TextBox } from 'winuionweb'
import { DataTemplate, Paragraph, Run, useI18n } from 'winuionweb/runtime'
import ControlExample from '../../components/ControlExample.vue'
import { createPageState } from '../../utils/pageState'
import itemsSample from '../samples/Templates/TemplatesCustomizeItemscontrolItemspaneltemplate.txt?raw'

const { locale } = useI18n()
const t = (en: string, zh: string) => locale === 'zh-CN' ? zh : en
const { pageTheme } = createPageState('templates')
const options = [1,2,3].map(i => t('Option ', '选项 ') + i)
const collection = Array.from({length:20}, (_, i) => t('Item ', '项目 ') + String(i + 1).padStart(2, '0'))
const panel = ref(0)
const itemsXaml = computed(() => {
  const markup = itemsSample.split('--- xaml')[1]?.trim() ?? ''
  return panel.value === 0 ? markup : markup.replace('<WrapGrid Orientation="Horizontal" />', '<StackPanel Orientation="Vertical" />')
})
</script>

<template>
  <ScrollViewer class="gallery-page-scroll" VerticalScrollBarVisibility="Auto" VerticalScrollMode="Auto">
    <StackPanel class="gallery-item-page templates-page">
      <StackPanel Margin="0,12,0,0" Spacing="12">
        <RichTextBlock>
          <Paragraph FontWeight="SemiBold"><Run :Text="t('Placement of Templates', '模板的放置位置')" /></Paragraph>
          <Paragraph><Run :Text="t('Templates can be defined at the app, page, or control level, similar to styles and resources. The placement is determined by the intended scope and reuse of the template.', '模板与样式和资源类似，可以定义在应用、页面或控件级别。放置位置取决于模板的作用域和复用方式。')" /></Paragraph>
        </RichTextBlock>
        <RichTextBlock>
          <Paragraph><Run :Text="t('There are 3 types of templates:', '模板有三种类型：')" /></Paragraph>
          <Paragraph><Run :Text="t('• ControlTemplate: customizes the structure of a control.', '• ControlTemplate：自定义控件的结构。')" /></Paragraph>
          <Paragraph><Run :Text="t('• DataTemplate: changes how individual items are displayed in a control like a ComboBox or ListView.', '• DataTemplate：更改 ComboBox、ListView 等控件中各项目的显示方式。')" /></Paragraph>
          <Paragraph><Run :Text="t('• ItemsPanelTemplate: defines how a collection of items is laid out.', '• ItemsPanelTemplate：定义集合中各项目的布局方式。')" /></Paragraph>
        </RichTextBlock>
      </StackPanel>
      <ControlExample :Theme="pageTheme" :HeaderText="t('Customize the look of a TextBox with a ControlTemplate', '使用 ControlTemplate 自定义 TextBox 外观')" SampleDefinition="Templates\TemplatesCustomizeLookTextboxControltemplate.txt">
        <ControlExample.Example>
          <StackPanel Spacing="8" class="templates-textbox" HorizontalAlignment="Left">
            <TextBlock :Text="t('Enter text here','在此输入文本')" />
            <Border MinWidth="200" Background="{ThemeResource CardBackgroundFillColorDefaultBrush}" BorderBrush="{ThemeResource AccentFillColorDefaultBrush}" BorderThickness="2" CornerRadius="4">
              <Grid Margin="4" ColumnDefinitions="Auto,*" ColumnSpacing="4">
                <SymbolIcon Symbol="Edit" VerticalAlignment="Center" />
                <TextBox Grid.Column="1" class="templates-content-element" Padding="8" BorderThickness="0" :ShowDeleteButton="false" :aria-label="t('Enter text here','在此输入文本')" />
              </Grid>
            </Border>
          </StackPanel>
        </ControlExample.Example>
      </ControlExample>
      <ControlExample :Theme="pageTheme" :HeaderText="t('Customize a ComboBox’s ItemTemplate using a DataTemplate', '使用 DataTemplate 自定义 ComboBox 的 ItemTemplate')" SampleDefinition="Templates\TemplatesCustomizeComboboxItemtemplateDatatemplate.txt">
        <ControlExample.Example>
          <ComboBox class="templates-dot-combo" :Header="t('Options','选项')" :ItemsSource="options" :SelectedIndex="0">
            <ComboBox.ItemTemplate>
              <DataTemplate>
                <StackPanel Orientation="Horizontal" Spacing="8">
                  <Ellipse Width="8" Height="8" Fill="{ThemeResource AccentFillColorDefaultBrush}" VerticalAlignment="Center" />
                  <TextBlock Text="{Binding}" />
                </StackPanel>
              </DataTemplate>
            </ComboBox.ItemTemplate>
          </ComboBox>
        </ControlExample.Example>
      </ControlExample>
      <ControlExample :Theme="pageTheme" :IsExperimental="true" :HeaderText="t('Create a DataTemplate in code','在代码中创建 DataTemplate')" SampleDefinition="Templates\TemplatesCreateDatatemplateInCode.txt">
        <ControlExample.Example>
          <ComboBox class="templates-code-combo" :Header="t('Options','选项')" :ItemsSource="options" :SelectedIndex="0">
            <ComboBox.ItemTemplate>
              <DataTemplate>
                <StackPanel Orientation="Horizontal" Spacing="8">
                  <FontIcon Glyph="&#xE734;" FontSize="14" />
                  <TextBlock Text="{Binding}" />
                </StackPanel>
              </DataTemplate>
            </ComboBox.ItemTemplate>
          </ComboBox>
        </ControlExample.Example>
      </ControlExample>
      <ControlExample :Theme="pageTheme" HorizontalContentAlignment="Stretch" :HeaderText="t('Customize an ItemsControl with an ItemsPanelTemplate','使用 ItemsPanelTemplate 自定义 ItemsControl')" SampleDefinition="Templates\TemplatesCustomizeItemscontrolItemspaneltemplate.txt" :Xaml="itemsXaml">
        <ControlExample.Example>
          <ListView
            class="templates-list"
            :class="{ 'uses-wrap-grid': panel === 0 }"
            HorizontalAlignment="Stretch"
            Height="240"
            :ItemsSource="collection"
          />
        </ControlExample.Example>
        <ControlExample.Options>
          <RadioButtons :ItemsSource="['WrapGrid','StackPanel']" v-model:SelectedIndex="panel" />
        </ControlExample.Options>
      </ControlExample>
    </StackPanel>
  </ScrollViewer>
</template>

<style scoped>
.templates-textbox :deep(.templates-content-element .win-textbox-border) { background: transparent !important; }
/* The sample supplies its own accent border; omit the stock TextBox focus part. */
.templates-textbox :deep(.templates-content-element .win-textbox-focus-border) { display: none !important; }
.templates-page :deep(.templates-list.uses-wrap-grid .win-list-content) { display: flex; flex-flow: row wrap; align-content: start; }
.templates-page :deep(.templates-list.uses-wrap-grid .win-list-item) { flex: 0 0 auto; width: auto; }
</style>
