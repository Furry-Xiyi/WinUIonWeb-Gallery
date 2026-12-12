<script setup lang="ts">
import { computed, ref, useId, watchPostEffect } from 'vue'
import { AutoSuggestBox, Border, Button, CheckBox, ColumnDefinition, Grid, Image, ListView, Page, RichTextBlock, ScrollViewer, StackPanel, TextBlock, TextBox } from 'winuionweb'
import { Hyperlink, Paragraph, Run, useI18n } from 'winuionweb/runtime'
import ControlExample from '../../components/ControlExample.vue'
import { createPageState } from '../../utils/pageState'
import grapes from '../samples/AccessibilityScreenReader/grapes.jpg'
import treetops from '../samples/AccessibilityScreenReader/treetops.jpg'

const { locale } = useI18n()
const l = (en: string, zh: string) => locale === 'zh-CN' ? zh : en
const { pageTheme } = createPageState('accessibilityscreenreader', { inheritTheme: true })
const examples = import.meta.glob<string>('../samples/AccessibilityScreenReader/*.txt', { query: '?raw', import: 'default', eager: true })

function sample(name: string) {
  const source = examples[`../samples/AccessibilityScreenReader/AccessibilityScreenReader${name}.txt`] ?? ''
  return source.split(/^--- xaml\r?\n/m)[1]?.split(/^--- /m)[0]?.trim() ?? ''
}

const id = useId()
const photoLabel = id + '-photos-label'
const emailHint = id + '-email-hint'
const cacheDescription = id + '-cache-description'
const studentsLabel = id + '-students-label'
const albumLabel = id + '-albums-label'
const sharedLabel = id + '-shared-label'
const photoInput = ref<InstanceType<typeof TextBox>>()
const emailInput = ref<InstanceType<typeof TextBox>>()

// TextBox exposes its editable node. ID references must be attached there, not to its layout wrapper.
watchPostEffect(() => {
  photoInput.value?.Element?.setAttribute('aria-labelledby', photoLabel)
  emailInput.value?.Element?.setAttribute('aria-describedby', emailHint)
})

const names = ['Nathan Quinn', 'Jessica Lamber', 'Carl Bond', 'Jessica Russel']
const albums = computed(() => [l('Trip to Redmond', '雷德蒙德之旅'), l('Visiting Ben', '拜访本')])
const shared = computed(() => [l("Valeria's cat", '瓦莱里娅的猫'), l("Paul's winter vacation", '保罗的寒假'), l('Cool street photography', '街头摄影')])
const choices = computed(() => [l('View', '查看'), l('Rename', '重命名'), l('Delete', '删除')])
const overview = 'https://learn.microsoft.com/windows/apps/design/accessibility/accessibility-overview'
const accessibility = 'https://learn.microsoft.com/windows/apps/design/accessibility/basic-accessibility-information'
const narrator = 'https://support.microsoft.com/windows/complete-guide-to-narrator-e4397a0d-ef4f-b386-d8ae-c172f109bdb1'
const landmarks = 'https://learn.microsoft.com/windows/apps/design/accessibility/landmarks-and-headings'
</script>

<template>
  <Page class="gallery-item-page-root" :RequestedTheme="pageTheme">
    <ScrollViewer class="gallery-page-scroll" VerticalScrollBarVisibility="Auto" VerticalScrollMode="Auto">
      <StackPanel class="gallery-item-page screen-reader-page" Spacing="12">
        <TextBlock class="page-header" role="heading" :aria-level="1" :Text="l('Screen Reader', '屏幕阅读器')" />
        <RichTextBlock>
          <Paragraph>
            <Run :Text="l('Accessibility makes your application usable by people of all abilities. See ', '无障碍设计让不同能力的用户都能使用应用。参阅')" />
            <Hyperlink :NavigateUri="overview">{{ l('Accessibility overview', '无障碍功能概述') }}</Hyperlink>
            <Run :Text="l('.', '。')" />
          </Paragraph>
          <Paragraph>
            <Hyperlink :NavigateUri="narrator">{{ l('Narrator', '讲述人') }}</Hyperlink>
            <Run :Text="l(' and other screen readers speak the name, role, and content of each control. The examples below expose these relationships through the browser accessibility tree. Windows UI Automation properties are shown in the source, not invoked by the web app.', '等屏幕阅读器会朗读控件的名称、角色和内容。下列示例通过浏览器无障碍树提供这些信息；源码展示的是 Windows UI 自动化属性，网页不直接调用它们。')" />
          </Paragraph>
        </RichTextBlock>

        <TextBlock Margin="0,20,0,0" Style="{ThemeResource SubtitleTextBlockStyle}" role="heading" :aria-level="2" :Text="l('Accessible names', '无障碍名称')" />
        <RichTextBlock>
          <Paragraph>
            <Run :Text="l('An accessible name is the short label a screen reader uses to identify a control. It usually matches the visible text. Images and inputs may need an explicit name. See ', '无障碍名称是屏幕阅读器用来识别控件的简短标签，通常与可见文字一致。图片和输入框可能需要显式名称。参阅')" />
            <Hyperlink :NavigateUri="accessibility + '#accessible-name'">{{ l('Accessible name', '无障碍名称') }}</Hyperlink>
            <Run :Text="l(' and ', '和')" />
            <Hyperlink :NavigateUri="accessibility + '#name-from-inner-text'">{{ l('Name from inner text', '从内部文本生成名称') }}</Hyperlink>
            <Run :Text="l('.', '。')" />
          </Paragraph>
        </RichTextBlock>
        <TextBlock Margin="0,20,0,0" Style="{ThemeResource BodyStrongTextBlockStyle}" role="heading" :aria-level="3" :Text="l('Getting an accessible name automatically', '自动获取无障碍名称')" />
        <TextBlock TextWrapping="Wrap" :Text="l('A control can get its name from the text it already displays.', '控件可以直接从显示的文字获取名称。')" />
        <ControlExample :Theme="pageTheme" :Xaml="sample('NameFromContent')">
          <ControlExample.Example>
            <StackPanel Spacing="12">
              <Button HorizontalAlignment="Left" :Content="l('Download survey', '下载问卷')" />
              <TextBlock Style="{ThemeResource CaptionTextBlockStyle}" TextWrapping="Wrap" :Text="l('The button takes its name from its visible content.', '按钮的名称来自其可见内容。')" />
            </StackPanel>
          </ControlExample.Example>
        </ControlExample>
        <ControlExample :Theme="pageTheme" :Xaml="sample('NameFromHeader')">
          <ControlExample.Example>
            <StackPanel Spacing="12">
              <TextBox Width="200" MaxWidth="100%" HorizontalAlignment="Left" :Header="l('Name', '姓名')" />
              <TextBox Width="200" MaxWidth="100%" HorizontalAlignment="Left" :PlaceholderText="l('Nickname', '昵称')" />
              <TextBox ref="emailInput" Width="200" MaxWidth="100%" HorizontalAlignment="Left" :Header="l('Email', '电子邮箱')" PlaceholderText="test@example.com" />
              <TextBlock :id="emailHint" class="screen-reader-hidden" Text="test@example.com" />
              <TextBlock Style="{ThemeResource CaptionTextBlockStyle}" TextWrapping="Wrap"
                :Text="l('The names are Name, Nickname, and Email. When there is a header and a placeholder, the header is the name and the example address is the description. A visible label is preferable to relying on a placeholder in production.', '这三个输入框的名称分别为姓名、昵称和电子邮箱。同时有标题和占位文本时，标题作为名称，示例地址作为说明。实际应用应优先使用可见标签。')" />
            </StackPanel>
          </ControlExample.Example>
        </ControlExample>

        <TextBlock Margin="0,20,0,0" Style="{ThemeResource BodyStrongTextBlockStyle}" role="heading" :aria-level="3" :Text="l('Setting an accessible name manually', '手动设置无障碍名称')" />
        <TextBlock TextWrapping="Wrap" :Text="l('Controls that do not have text content need an explicit name.', '没有可作为名称的文本内容时，需要显式提供名称。')" />
        <ControlExample :Theme="pageTheme" :Xaml="sample('NameOnListView')">
          <ControlExample.Example>
            <StackPanel Spacing="12">
              <ListView Width="300" MaxWidth="100%" HorizontalAlignment="Left" :aria-label="l('Contacts', '联系人')" :ItemsSource="names" />
              <TextBlock Style="{ThemeResource CaptionTextBlockStyle}" TextWrapping="Wrap" :Text="l('The list is named Contacts. Each item takes its own name from the text it displays.', '列表的名称为联系人，各个项目的名称来自对应的文本。')" />
            </StackPanel>
          </ControlExample.Example>
        </ControlExample>
        <ControlExample :Theme="pageTheme" :Xaml="sample('NameOnImage')">
          <ControlExample.Example>
            <StackPanel Spacing="12">
              <Border CornerRadius="{StaticResource ControlCornerRadius}" HorizontalAlignment="Left">
                <Image Height="150" HorizontalAlignment="Left" :Source="grapes" v-bind="{ 'AutomationProperties.Name': l('Grapes', '葡萄') }" />
              </Border>
              <TextBlock Style="{ThemeResource CaptionTextBlockStyle}" TextWrapping="Wrap" :Text="l('The image is named Grapes. In Narrator, use Narrator key + Left or Right Arrow to move between elements that do not take focus.', '图片的名称是葡萄。在讲述人中，可用讲述人键加左或右方向键浏览不能取得焦点的元素。')" />
            </StackPanel>
          </ControlExample.Example>
        </ControlExample>

        <TextBlock Margin="0,20,0,0" Style="{ThemeResource BodyStrongTextBlockStyle}" role="heading" :aria-level="3" :Text="l('Using another control to provide an accessible name', '使用其他控件提供无障碍名称')" />
        <TextBlock TextWrapping="Wrap" :Text="l('Reference a visible label instead of repeating its text as a separate accessible name.', '可引用可见标签，而不必再单独重复同一段文字。')" />
        <ControlExample :Theme="pageTheme" :Xaml="sample('LabeledBy')">
          <ControlExample.Example>
            <StackPanel Spacing="8">
              <TextBlock :id="photoLabel" aria-hidden="true" :Text="l('Searching Photos:', '搜索照片：')" />
              <TextBox ref="photoInput" Width="200" MaxWidth="100%" HorizontalAlignment="Left" />
              <TextBlock Style="{ThemeResource CaptionTextBlockStyle}" TextWrapping="Wrap" :Text="l('The input gets its name from Searching Photos above it.', '输入框的名称来自上方的「搜索照片」。')" />
            </StackPanel>
          </ControlExample.Example>
        </ControlExample>

        <TextBlock Margin="0,20,0,0" Style="{ThemeResource SubtitleTextBlockStyle}" role="heading" :aria-level="2" :Text="l('Common accessibility properties', '常用无障碍属性')" />
        <RichTextBlock>
          <Paragraph>
            <Run :Text="l('Descriptions, help text, position in a set, headings, and landmarks provide context beyond the name. See ', '说明、帮助文本、集合中的位置、标题和地标可提供名称以外的信息。参阅')" />
            <Hyperlink :NavigateUri="accessibility">{{ l('Expose basic accessibility information', '提供基本无障碍信息') }}</Hyperlink>
            <Run :Text="l(' and ', '和')" />
            <Hyperlink NavigateUri="https://learn.microsoft.com/accessibility-tools-docs/items/uwpxaml/control_fulldescription_describedby_helptext">{{ l('Setting supplemental information on a control', '为控件设置补充信息') }}</Hyperlink>
            <Run :Text="l('.', '。')" />
          </Paragraph>
        </RichTextBlock>
        <ControlExample :Theme="pageTheme" :Xaml="sample('DescriptionHelpTextAdd')">
          <ControlExample.Example>
            <StackPanel Spacing="8">
              <CheckBox :Content="l('Clear cache on exit', '退出时清除缓存')" :aria-describedby="cacheDescription" />
              <TextBlock :id="cacheDescription" aria-hidden="true" Foreground="{ThemeResource TextFillColorSecondaryBrush}" TextWrapping="Wrap"
                :Text="l('Deletes all cached items when closing the browser. This includes cookies, images, and browsing history.', '关闭浏览器时删除缓存项目，包括 Cookie、图片和浏览历史。')" />
              <Button HorizontalAlignment="Left" :Content="l('Cancel RSS subscriptions', '取消 RSS 订阅')"
                :aria-description="l('Launch the cancellation wizard', '启动取消订阅向导')"
                v-bind="{ 'ToolTipService.ToolTip': l('Launch the cancellation wizard', '启动取消订阅向导') }" />
            </StackPanel>
          </ControlExample.Example>
        </ControlExample>
        <ControlExample :Theme="pageTheme" :Xaml="sample('PositionIndicatePositionElement')">
          <ControlExample.Example>
            <StackPanel>
              <TextBlock :id="studentsLabel" aria-hidden="true" Style="{ThemeResource BodyStrongTextBlockStyle}" :Text="l('Students', '学生')" />
              <ListView :aria-labelledby="studentsLabel" :ItemsSource="names" />
              <StackPanel Orientation="Horizontal" Spacing="8" role="group" :aria-label="l('Student actions', '学生操作')">
                <Button v-for="(choice, i) in choices" :key="choice" :Content="choice"
                  :aria-description="l(`${i + 1} of ${choices.length}`, `第 ${i + 1} 项，共 ${choices.length} 项`)" />
              </StackPanel>
            </StackPanel>
          </ControlExample.Example>
        </ControlExample>

        <TextBlock Margin="0,20,0,0" Style="{ThemeResource SubtitleTextBlockStyle}" role="heading" :aria-level="2" :Text="l('Visual tree', '可视树')" />
        <RichTextBlock>
          <Paragraph>
            <Run :Text="l('Windows UI Automation provides Control, Content, and Raw views. The web uses ARIA to omit decorative content from the accessibility tree. See ', 'Windows UI 自动化提供控件、内容和原始视图。网页则使用 ARIA 将装饰内容从无障碍树中排除。参阅')" />
            <Hyperlink :NavigateUri="accessibility + '#influencing-the-ui-automation-tree-views'">{{ l('UI Automation tree views', 'UI 自动化树视图') }}</Hyperlink>
            <Run :Text="l('.', '。')" />
          </Paragraph>
        </RichTextBlock>
        <ControlExample :Theme="pageTheme" :Xaml="sample('RemoveControlContentVisual')">
          <ControlExample.Example>
            <StackPanel Orientation="Horizontal">
              <Border CornerRadius="{StaticResource ControlCornerRadius}">
                <Image Height="40" VerticalAlignment="Top" aria-hidden="true" :Source="treetops" />
              </Border>
              <TextBlock MaxWidth="400" Margin="8,-4,0,0" TextWrapping="WrapWholeWords"
                :Text="l('This is some demo text. The image is decorative and conveys no information, so a screen reader skips it.', '这是一段示例文字。图片仅作装饰，不传达信息，因此屏幕阅读器会跳过它。')" />
            </StackPanel>
          </ControlExample.Example>
        </ControlExample>

        <TextBlock Margin="0,20,0,0" Style="{ThemeResource SubtitleTextBlockStyle}" role="heading" :aria-level="2" :Text="l('Landmarks and headings', '地标和标题')" />
        <RichTextBlock>
          <Paragraph>
            <Run :Text="l('Landmarks and headings let screen reader users skim the structure of a page. See ', '地标和标题帮助屏幕阅读器用户快速浏览页面结构。参阅')" />
            <Hyperlink :NavigateUri="landmarks">{{ l('Landmarks and headings', '地标和标题') }}</Hyperlink>
            <Run :Text="l('.', '。')" />
          </Paragraph>
        </RichTextBlock>
        <TextBlock Margin="0,20,0,0" Style="{ThemeResource SubtitleTextBlockStyle}" role="heading" :aria-level="3" :Text="l('Landmarks', '地标')" />
        <TextBlock TextWrapping="Wrap" :Text="l('Landmarks mark major regions such as search, main content, and navigation. A custom landmark can have its own name.', '地标用于标记搜索、主要内容、导航等大型区域。自定义地标也可指定名称。')" />
        <ControlExample :Theme="pageTheme" :Xaml="sample('Landmarks')">
          <ControlExample.Example>
            <StackPanel>
              <TextBlock Margin="0,0,0,10" Style="{ThemeResource CaptionTextBlockStyle}" TextWrapping="Wrap"
                :Text="l('In Narrator scan mode, use D or Shift+D to move between landmarks.', '在讲述人扫描模式中，按 D 或 Shift+D 在地标之间移动。')" />
              <Grid class="screen-reader-landmarks">
                <Grid.ColumnDefinitions>
                  <ColumnDefinition Width="200" />
                  <ColumnDefinition Width="*" />
                  <ColumnDefinition Width="200" />
                </Grid.ColumnDefinitions>
                <StackPanel Grid.Column="0" Padding="6" Background="{ThemeResource CardStrokeColorDefaultBrush}" CornerRadius="{StaticResource ControlCornerRadius}" Spacing="8"
                  role="navigation" :aria-label="l('Sample navigation', '示例导航')">
                  <StackPanel role="search" :aria-label="l('Sample search', '示例搜索')">
                    <AutoSuggestBox :PlaceholderText="l('Search', '搜索')" v-bind="{ 'AutomationProperties.Name': l('Search', '搜索') }" />
                  </StackPanel>
                  <Button :Content="l('Open settings', '打开设置')" HorizontalAlignment="Left" />
                </StackPanel>
                <StackPanel Grid.Column="1" Padding="6" role="region" :aria-label="l('Sample main content', '示例主要内容')">
                  <TextBlock TextWrapping="WrapWholeWords" Text="Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat. Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur. Excepteur sint occaecat cupidatat non proident, sunt in culpa qui officia deserunt mollit anim id est laborum." />
                </StackPanel>
                <StackPanel Grid.Column="2" Padding="6" Background="{ThemeResource CardStrokeColorDefaultBrush}" CornerRadius="{StaticResource ControlCornerRadius}" Spacing="8"
                  role="complementary" :aria-label="l('Current viewers', '当前浏览者')">
                  <TextBlock role="heading" :aria-level="4" Style="{ThemeResource BodyStrongTextBlockStyle}" :Text="l('Current viewers', '当前浏览者')" />
                  <TextBlock FontStyle="Italic" :Text="l('No other users viewing', '没有其他用户正在浏览')" />
                </StackPanel>
              </Grid>
            </StackPanel>
          </ControlExample.Example>
        </ControlExample>

        <TextBlock Margin="0,20,0,0" Style="{ThemeResource SubtitleTextBlockStyle}" role="heading" :aria-level="3" :Text="l('Headings', '标题')" />
        <TextBlock TextWrapping="Wrap" :Text="l('Headings organize smaller groups of content. All the section titles on this page are accessible headings.', '标题用于组织较小的内容分组。本页的所有章节标题都可由屏幕阅读器识别。')" />
        <ControlExample :Theme="pageTheme" :Xaml="sample('Headings')">
          <ControlExample.Example>
            <StackPanel HorizontalAlignment="Left">
              <TextBlock Margin="0,0,0,10" Style="{ThemeResource CaptionTextBlockStyle}" TextWrapping="Wrap"
                :Text="l('In Narrator scan mode, use H or Shift+H to move between headings.', '在讲述人扫描模式中，按 H 或 Shift+H 在标题之间移动。')" />
              <StackPanel MaxWidth="500" HorizontalAlignment="Left">
                <TextBlock role="heading" :aria-level="4" FontSize="26" :Text="l('Lorem ipsums', '占位文本示例')" />
                <TextBlock role="heading" :aria-level="5" FontSize="22" :Text="l('Lorem ipsum', '经典占位文本')" />
                <TextBlock TextWrapping="WrapWholeWords" Text="Lorem ipsum dolor sit amet, consectetur adipiscing elit. Pellentesque feugiat velit pulvinar, vehicula nisi at, molestie risus. Duis consequat auctor libero vitae consectetur. Nullam efficitur euismod lacinia." />
                <TextBlock role="heading" :aria-level="5" FontSize="22" :Text="l('Cat ipsum', '猫咪占位文本')" />
                <TextBlock role="heading" :aria-level="6" FontSize="18" :Text="l('Standard', '普通猫咪')" />
                <TextBlock TextWrapping="WrapWholeWords" :Text="l('Mice litter kitter kitty litty little kitten big roar roar feed me but i will ruin the couch with my claws and hunt by meowing loudly at 5am next to human.', '小猫想抓老鼠、挠沙发，还会在清晨五点贴着人喵喵叫。')" />
                <TextBlock role="heading" :aria-level="6" FontSize="18" :Text="l('Cat breeds', '猫咪品种')" />
                <TextBlock TextWrapping="WrapWholeWords" :Text="l('Tabby abyssinian for jaguar. Thai russian blue and ragdoll, ocicat. Mouser puma so american bobtail for donskoy balinese. Scottish fold manx so siamese.', '虎斑猫、阿比西尼亚猫、俄罗斯蓝猫、布偶猫、美国短尾猫、巴厘猫和暹罗猫。')" />
                <TextBlock role="heading" :aria-level="5" FontSize="22" :Text="l('Bacon ipsum', '培根占位文本')" />
                <TextBlock TextWrapping="WrapWholeWords" :Text="l('Bacon ipsum dolor amet meatball nulla labore, tempor sirloin chicken frankfurter tail drumstick ex cupim ground round.', '培根、肉丸、西冷牛排、鸡肉、法兰克福香肠和鸡腿。')" />
              </StackPanel>
            </StackPanel>
          </ControlExample.Example>
        </ControlExample>

        <TextBlock Margin="0,20,0,0" Style="{ThemeResource SubtitleTextBlockStyle}" role="heading" :aria-level="3" :Text="l('Associating smaller groups of controls', '关联小组控件')" />
        <TextBlock TextWrapping="Wrap" :Text="l('Give related controls a named parent group so users have additional context even without a surrounding landmark.', '为相关控件的父分组命名，即使没有地标也能为用户提供额外的上下文。')" />
        <ControlExample :Theme="pageTheme" :Xaml="sample('ControlGroups')">
          <ControlExample.Example>
            <StackPanel Spacing="8">
              <TextBlock Style="{ThemeResource CaptionTextBlockStyle}" TextWrapping="Wrap"
                :Text="l('With Narrator, tab between the lists or use Narrator key + / to request the current context. Announcements can vary with the screen reader and verbosity settings.', '使用讲述人时，按 Tab 在列表间切换，或按讲述人键加斜杠查看当前上下文。实际朗读内容取决于屏幕阅读器和详细程度设置。')" />
              <StackPanel role="group" :aria-label="l('Album browser', '相册浏览器')">
                <StackPanel role="group" :aria-labelledby="albumLabel">
                  <TextBlock :id="albumLabel" Style="{ThemeResource BodyStrongTextBlockStyle}" :Text="l('My albums', '我的相册')" />
                  <ListView :aria-labelledby="albumLabel" :ItemsSource="albums" />
                </StackPanel>
                <StackPanel role="group" :aria-labelledby="sharedLabel">
                  <TextBlock :id="sharedLabel" Style="{ThemeResource BodyStrongTextBlockStyle}" :Text="l('Shared with me', '与我共享')" />
                  <ListView :aria-labelledby="sharedLabel" :ItemsSource="shared" />
                </StackPanel>
              </StackPanel>
            </StackPanel>
          </ControlExample.Example>
        </ControlExample>
      </StackPanel>
    </ScrollViewer>
  </Page>
</template>

<style scoped>
.screen-reader-page { container-type: inline-size; }
.screen-reader-hidden { display: none; }
@container (max-width: 690px) {
  .screen-reader-page .screen-reader-landmarks { display: flex !important; flex-direction: column; }
}
</style>
