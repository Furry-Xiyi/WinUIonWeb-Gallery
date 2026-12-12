<script setup lang="ts">
import { computed, ref } from 'vue'
import { AppBarSeparator, DatePicker, Grid, HyperlinkButton, InfoBar, ListView, RichTextBlock, ScrollViewer, StackPanel, TextBlock, TextBox } from 'winuionweb'
import { DataTemplate, Hyperlink, Paragraph, Run, useI18n } from 'winuionweb/runtime'
import ControlExample from '../../components/ControlExample.vue'
import { createPageState } from '../../utils/pageState'

const { locale } = useI18n()
const t = (en: string, zh: string) => locale === 'zh-CN' ? zh : en
const { pageTheme } = createPageState('binding')
const oneWay = ref(''), twoWay = ref(''), typed = ref('')
const date = ref<Date>()
const dateText = computed(() => date.value
  ? t('Selected date is: ', '所选日期：') + new Intl.DateTimeFormat(locale, { dateStyle:'full' }).format(date.value)
  : t('No date selected', '未选择日期'))
const model = { Title: t('Welcome to WinUI 3', '欢迎使用 WinUI 3'), Description: t('This is an example of binding to a view model.', '这是一个绑定到视图模型的示例。'), NullString: null }
const items = [
  { when: [5,15,9,30], content: t('Lorem ipsum dolor sit amet, consectetur adipiscing elit. Integer id facilisis lectus. Cras nec convallis ante, quis pulvinar tellus.', '这是第一项的详细说明，用于演示列表选择如何更新详情。') },
  { when: [6,22,14,15], content: t('Quisque accumsan pretium ligula in faucibus. Mauris sollicitudin augue vitae lorem cursus condimentum quis ac mauris.', '这是第二项的详细说明，选择此项会替换右侧内容。') },
  { when: [7,3,11,0], content: t('Ut consequat magna luctus justo egestas vehicula. Integer pharetra risus libero, et posuere justo mattis et.', '这是第三项的详细说明，不同项目显示各自的创建时间。') },
  { when: [8,10,16,45], content: t('Duis facilisis, quam ut laoreet commodo, elit ex aliquet massa, non varius tellus lectus et nunc.', '这是第四项的详细说明，标题、日期和内容会一起更新。') },
].map(({when, content}, index) => ({
  Title: t('Item ', '项目 ') + (index + 1),
  DateCreatedFormatted: new Intl.DateTimeFormat(locale, { year:'numeric', month:'short', day:'numeric', hour:'numeric', minute:'2-digit' }).format(new Date(2025,when[0],when[1],when[2],when[3])),
  Text: content,
}))
const nullBinding = "{x:Bind model.NullString, Mode=OneWay, TargetNullValue='" + t('Anonymous User','匿名用户') + "'}"
const index = ref(0)
const details = computed(() => items[index.value] ?? items[0])
</script>

<template>
  <ScrollViewer class="gallery-page-scroll" VerticalScrollBarVisibility="Auto" VerticalScrollMode="Auto">
    <StackPanel class="gallery-item-page binding-page">
      <StackPanel Margin="0,12,0,0" Spacing="12">
        <RichTextBlock>
          <Paragraph FontWeight="SemiBold"><Run :Text="t('Key concepts','关键概念')" /></Paragraph>
          <Paragraph><Run :Text="t('• Target: The property of a control to which data is bound (e.g., Text, Background, Visibility).','• 目标：绑定数据的控件属性，例如 Text、Background 或 Visibility。')" /></Paragraph>
          <Paragraph><Run :Text="t('• Source: The data being bound, such as a property in a class, another control, or a static resource.','• 源：要绑定的数据，例如类的属性、另一个控件或静态资源。')" /></Paragraph>
          <Paragraph><Run :Text="t('• Binding Modes:','• 绑定模式：')" /></Paragraph>
          <Paragraph><Run :Text="t('　• OneWay updates the target when the source changes.','　• OneWay：源发生变化时更新目标。')" /></Paragraph>
          <Paragraph><Run :Text="t('　• TwoWay updates both the target and the source.','　• TwoWay：源和目标相互更新。')" /></Paragraph>
          <Paragraph><Run :Text="t('　• OneTime sets the target once and does not update afterward.','　• OneTime：仅设置目标一次，之后不再更新。')" /></Paragraph>
        </RichTextBlock>
        <RichTextBlock>
          <Paragraph>
            <Run :Text="t('Learn more about the differences between x:Bind and Binding at ', '有关 x:Bind 和 Binding 的区别，请参阅 ')" />
            <Hyperlink NavigateUri="https://learn.microsoft.com/windows/apps/develop/data-binding/data-binding-in-depth#xbind-and-binding-feature-comparison"><Run Text="Microsoft Learn" /></Hyperlink>
            <Run :Text="t('.', '。')" />
          </Paragraph>
        </RichTextBlock>
      </StackPanel>
      <ControlExample :Theme="pageTheme" HorizontalContentAlignment="Stretch" :HeaderText="t('Binding between controls','在控件之间绑定')" SampleDefinition="Binding\BindingControls.txt">
        <ControlExample.Example>
          <StackPanel Spacing="12" class="binding-controls">
            <Grid class="binding-controls-grid" ColumnSpacing="12" ColumnDefinitions="*,Auto,*">
              <StackPanel Grid.Column="0" Spacing="8" class="one-way-example">
                <TextBlock FontWeight="SemiBold" :Text="t('OneWay binding','OneWay 单向绑定')" />
                <TextBox Width="380" MaxWidth="100%" HorizontalAlignment="Left" :aria-label="t('OneWay source','单向绑定源')" :PlaceholderText="t('Enter text here','在此输入文本')" v-model:Text="oneWay" />
                <TextBox Width="380" MaxWidth="100%" HorizontalAlignment="Left" :aria-label="t('OneWay target','单向绑定目标')" :PlaceholderText="t('Mirrors above text','同步上方文本')" Text="{x:Bind oneWay, Mode=OneWay}" />
              </StackPanel>
              <AppBarSeparator Grid.Column="1" class="binding-separator" />
              <StackPanel Grid.Column="2" Spacing="8" class="two-way-example">
                <TextBlock FontWeight="SemiBold" :Text="t('TwoWay binding','TwoWay 双向绑定')" />
                <TextBox Width="380" MaxWidth="100%" HorizontalAlignment="Left" :aria-label="t('TwoWay source','双向绑定源')" :PlaceholderText="t('Enter text here','在此输入文本')" v-model:Text="twoWay" />
                <TextBox Width="380" MaxWidth="100%" HorizontalAlignment="Left" :aria-label="t('TwoWay target','双向绑定目标')" :PlaceholderText="t('Mirrors and edits above text','可同步并编辑上方文本')" Text="{x:Bind twoWay, Mode=TwoWay, UpdateSourceTrigger=PropertyChanged}" />
              </StackPanel>
            </Grid>
            <RichTextBlock>
              <Paragraph><Run :Text="t('In OneWay mode, changes in the source are reflected in the target, but not vice versa.','OneWay 模式下，源中的更改会反映到目标中，反过来则不会。')" /></Paragraph>
              <Paragraph><Run :Text="t('In TwoWay mode, changes in either box update the other.','TwoWay 模式下，任一输入框的更改都会更新另一方。')" /></Paragraph>
            </RichTextBlock>
          </StackPanel>
        </ControlExample.Example>
      </ControlExample>
      <ControlExample :Theme="pageTheme" :HeaderText="t('Binding to a property in code-behind','绑定到代码隐藏文件中的属性')" SampleDefinition="Binding\BindingPropertyCodeBehind.txt">
        <ControlExample.Example>
          <StackPanel Spacing="8"><TextBlock HorizontalAlignment="Center" VerticalAlignment="Center" FontSize="24" :Text="t('Hello, WinUI 3!','你好，WinUI 3！')" /></StackPanel>
        </ControlExample.Example>
      </ControlExample>
      <ControlExample :Theme="pageTheme" :HeaderText="t('Using a function in x:Bind','在 x:Bind 中使用函数')" SampleDefinition="Binding\BindingFunctionBind.txt">
        <ControlExample.Example>
          <StackPanel Spacing="8">
            <DatePicker :Header="t('Select a date','选择日期')" v-model:SelectedDate="date" />
            <TextBlock class="binding-date-output" :Text="dateText" />
          </StackPanel>
        </ControlExample.Example>
      </ControlExample>
      <ControlExample :Theme="pageTheme" :HeaderText="t('Using a converter in Binding','在 Binding 中使用转换器')" SampleDefinition="Binding\ConverterBinding.txt">
        <ControlExample.Example>
          <StackPanel Spacing="8">
            <TextBox Width="300" MaxWidth="100%" :Header="t('Enter Text:','输入文本：')" :aria-label="t('Converter input','转换器输入')" class="binding-converter" v-model:Text="typed" />
            <TextBlock :Text="t('The input is not empty.','输入不为空。')" :Visibility="typed.trim().length ? 'Visible' : 'Collapsed'" />
          </StackPanel>
        </ControlExample.Example>
      </ControlExample>
      <ControlExample :Theme="pageTheme" :HeaderText="t('Binding to a view model','绑定到视图模型')" SampleDefinition="Binding\BindingViewModel.txt">
        <ControlExample.Example>
          <StackPanel Spacing="8">
            <TextBlock FontWeight="SemiBold" :Text="t('Title:','标题：')" />
            <TextBlock FontSize="16" Text="{x:Bind model.Title, Mode=OneWay}" />
            <TextBlock FontWeight="SemiBold" :Text="t('Description:','说明：')" />
            <TextBlock FontSize="16" Text="{x:Bind model.Description, Mode=OneWay}" TextWrapping="Wrap" />
          </StackPanel>
        </ControlExample.Example>
      </ControlExample>
      <InfoBar Margin="0,8,0,0" Title="MVVM Toolkit" Severity="Informational" :IsClosable="false" IsOpen
        :Message="t('The MVVM Toolkit, part of the .NET Community Toolkit, is designed to simplify implementing the Model-View-ViewModel (MVVM) pattern. The toolkit includes a sample app demonstrating its usage.', 'MVVM Toolkit 是 .NET Community Toolkit 的一部分，用于简化模型—视图—视图模型（MVVM）模式的实现。工具包包含演示其用法的示例应用。')">
        <InfoBar.ActionButton>
          <HyperlinkButton :Content="t('Go to the MVVM Toolkit repository','前往 MVVM Toolkit 仓库')" NavigateUri="https://github.com/CommunityToolkit/MVVM-Samples" />
        </InfoBar.ActionButton>
      </InfoBar>
      <ControlExample :Theme="pageTheme" :HeaderText="t('Binding with TargetNullValue','使用 TargetNullValue 绑定')" SampleDefinition="Binding\BindingTargetnullvalue.txt">
        <ControlExample.Example><StackPanel Spacing="8"><TextBlock :Text="nullBinding" /></StackPanel></ControlExample.Example>
      </ControlExample>
      <ControlExample :Theme="pageTheme" HorizontalContentAlignment="Stretch" :HeaderText="t('Binding a collection with data templates','使用数据模板绑定集合')" SampleDefinition="Binding\BindingCollectionDataTemplates.txt">
        <ControlExample.Example>
          <Grid ColumnSpacing="16" MinHeight="250" ColumnDefinitions="200,*" class="binding-master-details">
            <ListView Grid.Column="0" BorderBrush="{ThemeResource CardStrokeColorDefaultBrush}" BorderThickness="1" CornerRadius="4" :ItemsSource="items" v-model:SelectedIndex="index" SelectionMode="Single">
              <ListView.ItemTemplate>
                <DataTemplate>
                  <StackPanel Padding="4" Spacing="2">
                    <TextBlock FontWeight="SemiBold" Text="{x:Bind Title}" />
                    <TextBlock Foreground="{ThemeResource TextFillColorSecondaryBrush}" Style="{ThemeResource CaptionTextBlockStyle}" Text="{x:Bind DateCreatedFormatted}" />
                  </StackPanel>
                </DataTemplate>
              </ListView.ItemTemplate>
            </ListView>
            <StackPanel Grid.Column="1" Padding="16" Spacing="8" class="binding-selected-details">
              <TextBlock FontSize="20" FontWeight="SemiBold" :Text="details.Title" />
              <TextBlock Foreground="{ThemeResource TextFillColorSecondaryBrush}" Style="{ThemeResource CaptionTextBlockStyle}" :Text="details.DateCreatedFormatted" />
              <TextBlock TextWrapping="Wrap" :Text="details.Text" />
            </StackPanel>
          </Grid>
        </ControlExample.Example>
      </ControlExample>
    </StackPanel>
  </ScrollViewer>
</template>

<style scoped>
.binding-controls { container-type: inline-size; }
@container (max-width: 550px) {
  .binding-controls-grid { grid-template-columns: minmax(0,1fr) !important; row-gap: 12px; }
  .binding-controls-grid :deep(.one-way-example) { grid-area: 1 / 1 !important; }
  .binding-controls-grid :deep(.two-way-example) { grid-area: 2 / 1 !important; }
  .binding-controls-grid :deep(.binding-separator) { display: none; }
}
</style>
