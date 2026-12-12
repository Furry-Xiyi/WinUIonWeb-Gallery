<script setup lang="ts">
import { Button, RichTextBlock, ScrollViewer, StackPanel, TextBlock } from 'winuionweb'
import { Paragraph, Run, useI18n } from 'winuionweb/runtime'
import { ref } from 'vue'
import ControlExample from '../../components/ControlExample.vue'
import CounterControl from '../../components/examples/CounterControl.vue'
import TemperatureConverter from '../../components/examples/TemperatureConverter.vue'
import ValidatedPasswordBox from '../../components/examples/ValidatedPasswordBox.vue'
import { createPageState } from '../../utils/pageState'

const { locale } = useI18n()
const t = (en: string, zh: string) => locale === 'zh-CN' ? zh : en
const { pageTheme } = createPageState('customusercontrols')
const valid = ref(false)
</script>

<template>
  <ScrollViewer class="gallery-page-scroll" VerticalScrollBarVisibility="Auto" VerticalScrollMode="Auto">
    <StackPanel class="gallery-item-page custom-user-controls-page">
      <TextBlock :Text="t('Custom (templated) control', '自定义（模板化）控件')" Style="{StaticResource SubtitleHeadingTextBlockStyle}" Margin="0,8" />
      <StackPanel Spacing="8">
        <RichTextBlock>
          <Paragraph><Run :Text="t('A custom control is a reusable component that derives from Control. It provides flexibility through ControlTemplates and supports styling and theming.', '自定义控件是派生自 Control 的可复用组件。可以用 ControlTemplate 自定义其结构，并通过样式和主题资源调整外观。')" /></Paragraph>
        </RichTextBlock>
        <RichTextBlock>
          <Paragraph><Run :Text="t('• Encapsulation: Custom controls encapsulate behavior and UI logic for reuse across projects.', '• 封装：自定义控件可封装行为和界面逻辑，供不同项目复用。')" /></Paragraph>
          <Paragraph><Run :Text="t('• Theming: Theme resources support light and dark themes.', '• 主题：可通过主题资源支持浅色和深色主题。')" /></Paragraph>
        </RichTextBlock>
        <RichTextBlock>
          <Paragraph FontWeight="SemiBold"><Run :Text="t('Key points','要点')" /></Paragraph>
          <Paragraph><Run :Text="t('• Use Generic.xaml or a new ResourceDictionary to define the default style of a custom control.', '• 使用 Generic.xaml 或新的 ResourceDictionary 定义自定义控件的默认样式。')" /></Paragraph>
          <Paragraph><Run :Text="t('• Override OnApplyTemplate() to interact with template parts.', '• 重写 OnApplyTemplate()，与模板部件交互。')" /></Paragraph>
          <Paragraph><Run :Text="t('• Use DependencyProperty for properties that support data binding.', '• 需要支持数据绑定的属性使用 DependencyProperty。')" /></Paragraph>
        </RichTextBlock>
      </StackPanel>
      <ControlExample :Theme="pageTheme" :HeaderText="t('Counter Control with Increment/Decrement Mode','带递增和递减模式的计数器控件')" SampleDefinition="CustomUserControls\CustomUserControlsCounterControlIncrementDecrement.txt">
        <ControlExample.Example>
          <StackPanel Orientation="Horizontal" Spacing="8">
            <CounterControl mode="increment" />
            <CounterControl mode="decrement" />
          </StackPanel>
        </ControlExample.Example>
      </ControlExample>
      <ControlExample :Theme="pageTheme" :HeaderText="t('Basic Custom Password Box with Validation','带验证的自定义密码框')" SampleDefinition="CustomUserControls\CustomUserControlsBasicCustomPasswordBox.txt">
        <ControlExample.Example>
          <StackPanel Spacing="8">
            <ValidatedPasswordBox Width="240" HorizontalAlignment="Left" :minLength="8" :header="t('Password','密码')" :placeholder="t('Enter password...','输入密码…')" @validation-changed="valid=$event" />
            <Button Width="240" Style="{StaticResource AccentButtonStyle}" :Content="t('Submit','提交')" :IsEnabled="valid" />
          </StackPanel>
        </ControlExample.Example>
      </ControlExample>
      <TextBlock Text="UserControl" Style="{StaticResource SubtitleHeadingTextBlockStyle}" Margin="0,24,0,8" />
      <StackPanel Spacing="8">
        <RichTextBlock>
          <Paragraph><Run :Text="t('A UserControl is a reusable component that combines existing controls and logic into a cohesive unit. It encapsulates functionality and provides a consistent design across instances.', 'UserControl 将已有控件和逻辑组合成可复用的组件，用于封装功能并使多个实例保持一致的设计。')" /></Paragraph>
        </RichTextBlock>
      </StackPanel>
      <ControlExample :Theme="pageTheme" :HeaderText="t('Temperature Converter UserControl example','温度转换 UserControl 示例')" SampleDefinition="CustomUserControls\CustomUserControlsTemperatureConverterUsercontrolExample.txt">
        <ControlExample.Example><TemperatureConverter /></ControlExample.Example>
      </ControlExample>
    </StackPanel>
  </ScrollViewer>
</template>
