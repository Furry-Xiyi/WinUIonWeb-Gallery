<!-- Layout and sample excerpts adapted from Microsoft WinUI Gallery (MIT). -->
<script setup lang="ts">
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import { Border, Grid, Image, InfoBar, Page, RichTextBlock, ScrollViewer, StackPanel, TextBlock } from 'winuionweb'
import { FontIconSource, Hyperlink, Paragraph, Run, SolidColorBrush, useI18n, XamlString } from 'winuionweb/runtime'
import ControlExample from '../../components/ControlExample.vue'
import ThemeWrapper from '../../components/ThemeWrapper.vue'
import { createPageState } from '../../utils/pageState'
import darkImage from '../../assets/SampleMedia/Dark_Image.png'
import lightImage from '../../assets/SampleMedia/Light_Image.png'

const { locale } = useI18n()
const t = (en: string, zh: string) => locale === 'zh-CN' ? zh : en
const { pageTheme } = createPageState('xamlresources')
const startingTheme = pageTheme.value
const dark = computed(() => pageTheme.value === 'dark')
const themedImage = computed(() => dark.value ? darkImage : lightImage)
const toggleMessage = computed(() => t('Toggle the theme using the theme switch button in the top right corner.', '使用右上角的主题切换按钮切换主题。'))
const router = useRouter()
const showColors = () => { void router.push('/colors') }
</script>

<template>
  <Page>
    <Page.Resources>
      <SolidColorBrush x:Key="PrimaryColor" Color="#0078D4" />
      <SolidColorBrush x:Key="HighlightBrush" Color="#A94DC1" />
      <SolidColorBrush x:Key="FontColor" Color="White" />
    </Page.Resources>
    <ScrollViewer class="gallery-page-scroll" VerticalScrollBarVisibility="Auto" VerticalScrollMode="Auto">
      <StackPanel class="gallery-item-page resources-page">
        <TextBlock Margin="0,12,0,4" Style="{StaticResource SubtitleHeadingTextBlockStyle}" :Text="t('Creating and using XAML resources','创建和使用 XAML 资源')" />
        <StackPanel Spacing="12">
          <RichTextBlock>
            <Paragraph>
              <Run :Text="t('XAML resources are defined using the ', '使用 ')" />
              <Run FontFamily="Consolas" Text="ResourceDictionary" />
              <Run :Text="t(' element. The important parts are ', ' 元素定义 XAML 资源。关键部分是')" />
              <Run FontWeight="SemiBold" :Text="t('the resource’s key', '资源键')" />
              <Run :Text="t(' (a unique identifier) and ', '（唯一标识符）和')" />
              <Run FontWeight="SemiBold" :Text="t('the value', '资源值')" />
              <Run :Text="t(' (like a color or brush).', '（如颜色或画笔）。')" />
            </Paragraph>
          </RichTextBlock>
          <RichTextBlock>
            <Paragraph><Run :Text="t('• App-level: Resources are defined globally, accessible throughout the application.', '• 应用级：全局定义，可在整个应用中访问。')" /></Paragraph>
            <Paragraph><Run :Text="t('• Page-level: Resources are defined specific to a particular page.', '• 页面级：仅为特定页面定义。')" /></Paragraph>
            <Paragraph><Run :Text="t('• Control-level: Resources are defined local to a specific control, such as a Button or Grid.', '• 控件级：仅在按钮或网格等特定控件中定义。')" /></Paragraph>
          </RichTextBlock>
          <RichTextBlock>
            <Paragraph FontWeight="SemiBold"><Run :Text="t('Tips', '提示')" /></Paragraph>
            <Paragraph><Run :Text="t('• Naming: Use descriptive keys to make resources easier to identify.', '• 命名：使用描述性的键，便于识别资源。')" /></Paragraph>
            <Paragraph><Run :Text="t('• Scope: Define resources at the narrowest scope possible to improve maintainability.', '• 范围：在尽可能小的范围内定义资源，便于维护。')" /></Paragraph>
            <Paragraph>
              <Run :Text="t('• Access: Use ', '• 访问：在 XAML 中通常使用 ')" />
              <Run FontFamily="Consolas" Text="{}{StaticResource Key}" />
              <Run :Text="t(' in XAML and ', '，在 C# 中运行时使用 ')" />
              <Run FontFamily="Consolas" Text="Resources[&quot;Key&quot;]" />
              <Run :Text="t(' for runtime access in C#.', '。')" />
            </Paragraph>
          </RichTextBlock>
        </StackPanel>

        <ControlExample :Theme="pageTheme" :HeaderText="t('XAML resources', 'XAML 资源')" SampleDefinition="XamlResources\Xamlresources.txt">
          <ControlExample.Example>
            <StackPanel Padding="8" Background="{StaticResource PrimaryColor}" CornerRadius="{StaticResource ControlCornerRadius}" class="resource-hierarchy-demo">
              <TextBlock FontSize="24" Foreground="White" TextWrapping="Wrap" :Text="t('Using application-level resources','使用应用级资源')" />
              <StackPanel Margin="8" Padding="8" Background="{StaticResource HighlightBrush}" CornerRadius="{StaticResource ControlCornerRadius}">
                <TextBlock FontSize="18" Foreground="{StaticResource FontColor}" TextWrapping="Wrap" :Text="t('Using page-level resources','使用页面级资源')" />
                <StackPanel Margin="8" Padding="8" CornerRadius="{StaticResource ControlCornerRadius}">
                  <StackPanel.Resources>
                    <SolidColorBrush x:Key="BackgroundColor" Color="#E2241A" />
                    <XamlString x:Key="Description">{{ t("Using control-level resources","使用控件级资源") }}</XamlString>
                  </StackPanel.Resources>
                  <Grid Padding="8" Background="{StaticResource BackgroundColor}" CornerRadius="{StaticResource ControlCornerRadius}">
                    <TextBlock Foreground="White" TextWrapping="Wrap" Text="{StaticResource Description}" />
                  </Grid>
                </StackPanel>
              </StackPanel>
            </StackPanel>
          </ControlExample.Example>
        </ControlExample>

        <TextBlock Margin="0,24,0,4" Style="{StaticResource SubtitleHeadingTextBlockStyle}" :Text="t('Theme resources','主题资源')" />
        <StackPanel Spacing="12">
          <RichTextBlock>
            <Paragraph>
              <Run :Text="t('WinUI 3 includes built-in theme resources for commonly used colors. See all brushes on the ', 'WinUI 3 为常用颜色提供了内置主题资源。请前往')" />
              <Hyperlink @Click="showColors"><Run :Text="t('Color page','颜色页')" /></Hyperlink>
              <Run :Text="t('.','查看所有画笔。')" />
            </Paragraph>
          </RichTextBlock>
          <RichTextBlock>
            <Paragraph><Run Text="• " /><Run FontWeight="SemiBold" Text="ThemeResource" /><Run :Text="t(' is used for dynamic theme-based updates.', ' 用于跟随主题动态更新。')" /></Paragraph>
            <Paragraph><Run Text="• " /><Run FontWeight="SemiBold" Text="ThemeDictionaries" /><Run :Text="t(' provide different values for light and dark themes.', ' 可分别为浅色和深色主题提供资源值。')" /></Paragraph>
            <Paragraph><Run :Text="t('• Provide a fallback value for themes that lack a specific entry.', '• 为未单独定义的主题提供回退值。')" /></Paragraph>
            <Paragraph><Run Text="• " /><Run FontFamily="Consolas" Text="SetThemeResourceBinding" /><Run :Text="t(' applies a ThemeResource from code. This WinUI API is experimental.', ' 可通过代码应用随主题更新的资源。这是 WinUI 实验性 API。')" /></Paragraph>
          </RichTextBlock>
        </StackPanel>

        <ControlExample :Theme="pageTheme" HorizontalContentAlignment="Stretch" :HeaderText="t('StaticResource versus ThemeResource','StaticResource 与 ThemeResource 的对比')" SampleDefinition="XamlResources\XamlResourcesStaticresourceVersusThemeresource.txt">
          <ControlExample.Example>
            <StackPanel Spacing="8">
              <InfoBar :Message="toggleMessage" :IsClosable="false" :IsOpen="true" HorizontalAlignment="Left"><InfoBar.IconSource><FontIconSource Glyph="&#xE793;" /></InfoBar.IconSource></InfoBar>
              <ThemeWrapper :theme="startingTheme">
                <Grid Background="{ThemeResource SolidBackgroundFillColorBaseBrush}" class="static-resource-demo">
                  <TextBlock FontSize="16" Foreground="{ThemeResource TextFillColorPrimaryBrush}" TextWrapping="Wrap" :Text="t('StaticResource uses the value defined when the app starts and does not update when the theme changes.', 'StaticResource 使用应用启动时的值，切换主题时不会更新。')" />
                </Grid>
              </ThemeWrapper>
              <Grid Background="{ThemeResource SolidBackgroundFillColorBaseBrush}" class="dynamic-resource-demo">
                <TextBlock FontSize="16" Foreground="{ThemeResource TextFillColorPrimaryBrush}" TextWrapping="Wrap" :Text="t('ThemeResource adapts automatically to the current theme. If the app switches from light to dark, the color defined by ThemeResource changes.', 'ThemeResource 会自动适应当前主题。从浅色切换到深色时，ThemeResource 定义的颜色随之变化。')" />
              </Grid>
            </StackPanel>
          </ControlExample.Example>
        </ControlExample>

        <ControlExample :Theme="pageTheme" HorizontalContentAlignment="Stretch" :HeaderText="t('Define a new theme resource','定义新的主题资源')" SampleDefinition="XamlResources\XamlResourcesDefineNewThemeResource.txt">
          <ControlExample.Example>
            <StackPanel Spacing="12">
              <InfoBar :Message="toggleMessage" :IsClosable="false" :IsOpen="true" HorizontalAlignment="Left"><InfoBar.IconSource><FontIconSource Glyph="&#xE793;" /></InfoBar.IconSource></InfoBar>
              <Grid>
                <StackPanel MaxWidth="700" Padding="8" HorizontalAlignment="Center" VerticalAlignment="Center" :Background="dark ? '#333' : '#eee'" CornerRadius="{StaticResource ControlCornerRadius}" Spacing="4">
                  <TextBlock :Foreground="dark ? '#eee' : '#333'" Style="{StaticResource SubtitleTextBlockStyle}" :Text="dark ? t('Dark theme','深色主题') : t('Light theme','浅色主题')" />
                  <Grid class="theme-resource-image" CornerRadius="{StaticResource ControlCornerRadius}">
                    <Image :Source="themedImage" Stretch="Uniform" v-bind="{ 'AutomationProperties.Name': t('Windows landscape illustration','Windows 风景插图') }" />
                  </Grid>
                </StackPanel>
              </Grid>
            </StackPanel>
          </ControlExample.Example>
        </ControlExample>

        <ControlExample :Theme="pageTheme" HorizontalContentAlignment="Stretch" :HeaderText="t('Set a ThemeResource from code','通过代码设置 ThemeResource')" SampleDefinition="XamlResources\XamlResourcesSetThemeResourceFromCode.txt">
          <ControlExample.Example>
            <StackPanel Spacing="12">
              <InfoBar :Message="toggleMessage" :IsClosable="false" :IsOpen="true" HorizontalAlignment="Left"><InfoBar.IconSource><FontIconSource Glyph="&#xE793;" /></InfoBar.IconSource></InfoBar>
              <TextBlock TextWrapping="Wrap" :Text="t('FrameworkElement.SetThemeResourceBinding is an experimental WinUI API. This web example demonstrates the same behavior; switch the theme to compare it with a one-time resource lookup.', 'FrameworkElement.SetThemeResourceBinding 是实验性 WinUI API。此网页示例演示相同行为，请切换主题，与一次性资源查找比较。')" />
              <Grid HorizontalAlignment="Left" ColumnSpacing="12" class="code-theme-resource-demo">
                <Grid.ColumnDefinitions><ColumnDefinition Width="*" /><ColumnDefinition Width="*" /></Grid.ColumnDefinitions>
                <ThemeWrapper :theme="startingTheme" v-bind="{ 'Grid.Column': 0 }">
                  <Border Padding="12" Background="{ThemeResource AccentFillColorDefaultBrush}" CornerRadius="{StaticResource ControlCornerRadius}" class="one-time-resource-demo">
                    <TextBlock Foreground="{ThemeResource TextOnAccentFillColorPrimaryBrush}" TextWrapping="Wrap" :Text="t('A one-time resource lookup keeps the value from when it was read.', '一次性资源查找会保留最初读取的值。')" />
                  </Border>
                </ThemeWrapper>
                <Border Grid.Column="1" Padding="12" Background="{ThemeResource AccentFillColorDefaultBrush}" CornerRadius="{StaticResource ControlCornerRadius}" class="theme-resource-binding-demo">
                  <TextBlock Foreground="{ThemeResource TextOnAccentFillColorPrimaryBrush}" TextWrapping="Wrap" :Text="t('SetThemeResourceBinding updates when the theme changes.', 'SetThemeResourceBinding 会在主题变化时更新。')" />
                </Border>
              </Grid>
            </StackPanel>
          </ControlExample.Example>
        </ControlExample>
      </StackPanel>
    </ScrollViewer>
  </Page>
</template>

<style scoped>
.theme-resource-image { overflow: hidden; }
.code-theme-resource-demo { width: min(100%, 412px); }
</style>