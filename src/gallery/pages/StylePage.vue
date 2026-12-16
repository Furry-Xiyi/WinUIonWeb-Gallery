<!-- Layout and sample excerpts adapted from Microsoft WinUI Gallery (MIT). -->
<script setup lang="ts">
import { Button, RichTextBlock, ScrollViewer, StackPanel, TextBlock } from 'winuionweb'
import { Paragraph, Run, useI18n } from 'winuionweb/runtime'
import ControlExample from '../../components/ControlExample.vue'
import { galleryAcrylicEnabled } from '../../utils/galleryMaterials'
import { createPageState } from '../../utils/pageState'

const { locale } = useI18n()
const t = (en: string, zh: string) => locale === 'zh-CN' ? zh : en
const { pageTheme } = createPageState('xamlstyles')
const customButtonStyle = {
  Style: '{StaticResource ButtonRevealStyle}',
  Background: galleryAcrylicEnabled ? '{ThemeResource AccentAcrylicBackgroundFillColorDefaultBrush}' : '{ThemeResource AccentFillColorDefaultBrush}',
  MinWidth: 200
}
const implicitTextStyle = { FontSize: 16, FontFamily: 'Consolas', FontWeight: 'Bold' }
</script>

<template>
  <ScrollViewer class="gallery-page-scroll" VerticalScrollBarVisibility="Auto" VerticalScrollMode="Auto">
    <StackPanel class="gallery-item-page styles-page">
      <StackPanel Margin="0,12,0,0" Spacing="12">
        <RichTextBlock>
          <Paragraph><Run :Text="t('The definition of styles is similar to other resources: app-level, page-level, control-level.', '样式的定义与其他资源类似，可以定义在应用级、页面级或控件级。')" /></Paragraph>
        </RichTextBlock>
        <RichTextBlock>
          <Paragraph><Run Text="• " /><Run FontWeight="SemiBold" :Text="t('Styles','样式')" /><Run :Text="t(' are reusable collections of property settings for a specific control type.', '是一组可以在同类控件上复用的属性设置。')" /></Paragraph>
          <Paragraph><Run :Text="t('• A ', '• ')" /><Run FontWeight="SemiBold" :Text="t('keyed style', '带键的样式')" /><Run :Text="t(' is used for explicit application, while an ', '用于显式应用，而')" /><Run FontWeight="SemiBold" :Text="t('implicit style','隐式样式')" /><Run :Text="t(' is used for automatic application to all controls of a type.', '会自动应用于范围内该类型的所有控件。')" /></Paragraph>
          <Paragraph><Run :Text="t('• Styles improve maintainability, consistency, and reduce repetition in XAML code.', '• 样式提高可维护性和一致性，并减少 XAML 代码中的重复。')" /></Paragraph>
        </RichTextBlock>
      </StackPanel>
      <ControlExample :Theme="pageTheme" :HeaderText="t('Creating and applying a style','创建并应用样式')" SampleDefinition="XamlStyles\XamlStylesCreatingApplyingStyle.txt">
        <ControlExample.Example>
          <StackPanel Spacing="8" class="keyed-style-demo">
            <Button :Content="t('Default style','默认样式')" />
            <Button v-bind="customButtonStyle" :Content="t('Custom style','自定义样式')" />
            <Button v-bind="{ ...customButtonStyle, Background: '{ThemeResource SystemFillColorCriticalBackgroundBrush}' }" :Content="t('Custom style with overridden background','替换了背景的自定义样式')" />
          </StackPanel>
        </ControlExample.Example>
      </ControlExample>
      <ControlExample :Theme="pageTheme" :HeaderText="t('Style without a key (implicit style)','无键的隐式样式')" SampleDefinition="XamlStyles\XamlStylesStyleWithoutKeyImplicit.txt">
        <ControlExample.Example>
          <StackPanel class="implicit-style-demo">
            <TextBlock v-bind="implicitTextStyle" :Text="t('This style is applied automatically!', '此样式会自动应用！')" />
            <TextBlock v-bind="implicitTextStyle" :Text="t('No need to set a key.', '不需要设置资源键。')" />
          </StackPanel>
        </ControlExample.Example>
      </ControlExample>
    </StackPanel>
  </ScrollViewer>
</template>