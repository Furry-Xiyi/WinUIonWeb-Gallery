<script setup lang="ts">
import { PagerControl, ScrollViewer, StackPanel, TextBlock } from 'winuionweb'
import { useI18n } from 'winuionweb/runtime'
import ControlExample from '../../components/ControlExample.vue'
import { createPageState } from '../../utils/pageState'
const { locale } = useI18n()
const tr = (en: string, zh: string) => locale === 'zh-CN' ? zh : en
const { pageTheme } = createPageState('pagercontrol')
</script>

<template>
  <ScrollViewer class="gallery-page-scroll" VerticalScrollBarVisibility="Auto" VerticalScrollMode="Auto">
    <StackPanel class="gallery-item-page" Spacing="16">
      <ControlExample :HeaderText="tr('A basic pager', '基本分页器')" :Theme="pageTheme" SampleDefinition="PagerControl\PagerControlBasic.txt">
        <ControlExample.Example>
          <PagerControl AutomationProperties.AutomationId="PagerControlBasic" :aria-label="tr('Page selector', '页码选择器')"
            NumberOfPages="12" SelectedPageIndex="2" :PrefixText="tr('Page', '页码')" :SuffixText="tr('of', '共')" />
        </ControlExample.Example>
      </ControlExample>
      <ControlExample :HeaderText="tr('Pager display modes', '分页器显示模式')" :Theme="pageTheme" SampleDefinition="PagerControl\PagerControlDisplayModes.txt">
        <ControlExample.Example>
          <StackPanel Spacing="20">
            <StackPanel Spacing="8">
              <TextBlock Style="{StaticResource BodyStrongTextBlockStyle}" :Text="tr('Number box', '数字框')" />
              <PagerControl AutomationProperties.AutomationId="PagerControlNumberBox" :aria-label="tr('Number box page selector', '数字框页码选择器')"
                DisplayMode="NumberBox" NumberOfPages="50" SelectedPageIndex="9" :PrefixText="tr('Page', '页码')" :SuffixText="tr('of', '共')" />
            </StackPanel>
            <StackPanel Spacing="8">
              <TextBlock Style="{StaticResource BodyStrongTextBlockStyle}" :Text="tr('Button panel', '按钮面板')" />
              <PagerControl AutomationProperties.AutomationId="PagerControlButtonPanel" :aria-label="tr('Button panel page selector', '按钮面板页码选择器')"
                DisplayMode="ButtonPanel" FirstButtonVisibility="Visible" LastButtonVisibility="Visible" NextButtonVisibility="Visible"
                NumberOfPages="20" PreviousButtonVisibility="Visible" SelectedPageIndex="4" />
            </StackPanel>
          </StackPanel>
        </ControlExample.Example>
      </ControlExample>
      <ControlExample :HeaderText="tr('Unbounded pagers', '无上限分页器')" :Theme="pageTheme" SampleDefinition="PagerControl\PagerControlUnbounded.txt">
        <ControlExample.Example>
          <StackPanel Spacing="20">
            <TextBlock TextWrapping="Wrap" :Text="tr('Set NumberOfPages to -1 when the final page is not known. Unbounded pagers omit the total-page count and last-page navigation.', '如果不知道总页数，将 NumberOfPages 设为 -1。无上限分页器不会显示总页数或末页按钮。')" />
            <StackPanel Spacing="8">
              <TextBlock Style="{StaticResource BodyStrongTextBlockStyle}" :Text="tr('Number box', '数字框')" />
              <PagerControl AutomationProperties.AutomationId="PagerControlUnboundedNumberBox" :aria-label="tr('Unbounded number box page selector', '无上限数字框页码选择器')"
                DisplayMode="NumberBox" NumberOfPages="-1" SelectedPageIndex="99" :PrefixText="tr('Page', '页码')" />
            </StackPanel>
            <StackPanel Spacing="8">
              <TextBlock Style="{StaticResource BodyStrongTextBlockStyle}" :Text="tr('Button panel', '按钮面板')" />
              <PagerControl AutomationProperties.AutomationId="PagerControlUnboundedButtonPanel" :aria-label="tr('Unbounded button panel page selector', '无上限按钮面板页码选择器')"
                DisplayMode="ButtonPanel" FirstButtonVisibility="Visible" NextButtonVisibility="Visible"
                NumberOfPages="-1" PreviousButtonVisibility="Visible" SelectedPageIndex="99" />
            </StackPanel>
          </StackPanel>
        </ControlExample.Example>
      </ControlExample>
    </StackPanel>
  </ScrollViewer>
</template>
