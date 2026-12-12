<template>
  <Page>
    <ScrollViewer class="gallery-page-scroll" VerticalScrollBarVisibility="Auto" VerticalScrollMode="Auto">
      <StackPanel class="gallery-item-page xaml-conditional-page">
        <StackPanel class="gallery-page-content" Spacing="12">
          <InfoBar :Title="labels.parse" :Message="labels.message" Margin="0,24,0,0" :IsClosable="false" :IsOpen="true" Severity="Informational" />
          <ControlExample :SampleDefinition="samplePath('Elements')" :HeaderText="labels.elements" :Theme="pageTheme">
            <ControlExample.Example>
              <StackPanel Spacing="8">
                <InfoBar v-if="model.elements.has('Success')" :Title="labels.newTitle" :Message="labels.newMessage" :IsClosable="false" :IsOpen="true" Severity="Success" />
                <InfoBar v-if="model.elements.has('Warning')" :Title="labels.oldTitle" :Message="labels.oldMessage" :IsClosable="false" :IsOpen="true" Severity="Warning" />
              </StackPanel>
            </ControlExample.Example>
          </ControlExample>
          <ControlExample :SampleDefinition="samplePath('Attributes')" :HeaderText="labels.attributes" :Theme="pageTheme">
            <ControlExample.Example>
              <Button :Background="model.background" Foreground="White" :Content="labels.button" />
            </ControlExample.Example>
          </ControlExample>
          <ControlExample :SampleDefinition="samplePath('SettersStyle')" :HeaderText="labels.setters" :Theme="pageTheme">
            <ControlExample.Example>
              <StackPanel Spacing="8">
                <TextBlock :FontSize="model.fontSize" :FontWeight="model.fontWeight" :Text="labels.heading" />
              </StackPanel>
            </ControlExample.Example>
          </ControlExample>
        </StackPanel>
      </StackPanel>
    </ScrollViewer>
  </Page>
</template>
<script setup lang="ts">
import { Button, InfoBar, Page, ScrollViewer, StackPanel, TextBlock } from 'winuionweb'
import { useI18n } from 'winuionweb/runtime'
import ControlExample from '../../components/ControlExample.vue'
import { createPageState } from '../../utils/pageState'
import source from '../samples/CustomXamlConditionals/CustomXamlConditionalsPage.xaml?raw'
import { parseConditionalSamples } from '../samples/CustomXamlConditionals/parseConditionalSamples'

const { locale } = useI18n()
const { pageTheme } = createPageState('customxamlconditionals')
const samplePath = (name: string) => 'CustomXamlConditionals\\CustomXamlConditionalsConditional' + name + '.txt'
const model = parseConditionalSamples(source, { NewExperience: true, LegacyMode: false })
const labels = locale === 'zh-CN' ? {
  parse: '解析时评估', message: 'IXamlCondition 仅在解析时评估。以下示例使用默认标志：NewExperience 为 true，LegacyMode 为 false。要在原生应用查看另一种变体，请在 InitializeComponent 之前配置 FeatureFlagCondition.FeatureFlags，通常在 App.xaml.cs 中设置，然后重新启动应用。',
  elements: '条件元素', attributes: '条件属性', setters: '样式中的条件 Setter',
  newTitle: '新体验', newMessage: '解析页面时 NewExperience 标志为 true，因此包含此信息栏。',
  oldTitle: '旧版模式', oldMessage: '解析页面时 LegacyMode 标志为 true，因此包含此信息栏。',
  button: '背景取决于启用的标志', heading: '使用条件 Setter 设置样式的标题'
} : {
  parse: 'Parse-time evaluation', message: 'IXamlCondition is parse-time only. The samples below were evaluated against the default flag values (NewExperience=true, LegacyMode=false). To see the other variant, change FeatureFlagCondition.FeatureFlags before InitializeComponent (typically in App.xaml.cs) and restart the app.',
  elements: 'Conditional elements', attributes: 'Conditional attributes', setters: 'Conditional Setters in a Style',
  newTitle: 'New experience', newMessage: "This InfoBar is included because the 'NewExperience' flag was true when the page was parsed.",
  oldTitle: 'Legacy mode', oldMessage: "This InfoBar is included because the 'LegacyMode' flag was true when the page was parsed.",
  button: 'Background depends on the active flag', heading: 'Heading styled with conditional Setters'
}
</script>
