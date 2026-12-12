<!-- Adapted from Microsoft WinUI Gallery TypographyPage.xaml and TypographyControl.xaml (MIT), 07ff476140efb9ed8de5e4778160b34d8bbf358f. -->
<template>
  <Page>
    <ScrollViewer class="gallery-page-scroll" VerticalScrollBarVisibility="Auto" VerticalScrollMode="Auto" HorizontalScrollMode="Disabled">
      <Grid class="gallery-item-page typography-page">
        <Grid.RowDefinitions><RowDefinition Height="Auto" /><RowDefinition Height="*" /></Grid.RowDefinitions>
        <RichTextBlock Margin="0,4,0,0">
          <Paragraph><Run :Text="tr('intro') + ' '" /><Hyperlink NavigateUri="https://learn.microsoft.com/windows/apps/design/downloads/#fonts">Segoe UI Variable</Hyperlink><Run :Text="'. ' + tr('guidance')" /></Paragraph>
        </RichTextBlock>
        <ControlExample Grid.Row="1" Margin="0,16,0,0" HorizontalContentAlignment="Stretch" :Theme="pageTheme" :HeaderText="tr('ramp')" :XamlSource="source">
          <StackPanel HorizontalAlignment="Stretch" Orientation="Vertical">
            <ScrollViewer class="typography-horizontal" Height="450" HorizontalScrollBarVisibility="Auto" HorizontalScrollMode="Auto" VerticalScrollBarVisibility="Hidden">
              <Canvas :ref="registerRoot" Width="750" Height="450" HorizontalAlignment="Left">
                <Image Width="750" Height="450" Canvas.ZIndex="0" :Source="headerImage" :aria-label="tr('illustration')" />
                <template v-for="point in hotspots" :key="point.label">
                  <Button v-bind="{ 'Canvas.Left': point.x, 'Canvas.Top': point.y }" Padding="4" HorizontalAlignment="Right" VerticalAlignment="Top" Canvas.ZIndex="1" :aria-label="tr('show') + ': ' + tr(point.label)" v-bind:[tooltipKey]="tr(point.label)" @Click="toggle(point.label, $event)">
                    <FontIcon FontSize="16" Glyph="&#xE946;" />
                  </Button>
                  <TeachingTip Width="184" Background="{ThemeResource TeachingTipTransientBackground}" :Title="tr(point.label)" :Target="targets[point.label]" :IsOpen="activeTip === point.label" @update:IsOpen="setOpen(point.label, $event)" />
                </template>
              </Canvas>
            </ScrollViewer>
            <DesignResourceTable Kind="Typography" class="typography-horizontal" :Text="tr" />
          </StackPanel>
        </ControlExample>
      </Grid>
    </ScrollViewer>
  </Page>
</template>

<script setup lang="ts">
import { computed, ref, shallowReactive } from 'vue'
import { DesignResourceTable, typographyRole, typographyStyles, useI18n } from 'winuionweb'
import ControlExample from '../../components/ControlExample.vue'
import { createPageState } from '../../utils/pageState'
import { useDesignIllustrationTheme } from '../samples/DesignGuidance/useDesignIllustrationTheme'
import lightImage from '../samples/DesignGuidance/assets/Typography.light.png'
import darkImage from '../samples/DesignGuidance/assets/Typography.dark.png'

const { t } = useI18n()
const tr = (key: string) => t('design.typography.' + key)
const { pageTheme } = createPageState('typography', { inheritTheme: true })
const { dark, registerRoot } = useDesignIllustrationTheme(pageTheme)
const headerImage = computed(() => dark.value ? darkImage : lightImage)
const tooltipKey = 'ToolTipService.ToolTip'
const rows = Object.keys(typographyStyles)
const source = computed(() => rows.map(key => '<TextBlock Text="' + tr(typographyRole(key)) + '" Style="{StaticResource ' + key + '}" />').join('\n'))
const hotspots = [
  { label: 'Caption', x: 650, y: 60 }, { label: 'Body', x: 190, y: 280 },
  { label: 'BodyStrong', x: 83, y: 245 }, { label: 'Title', x: 320, y: 20 },
  { label: 'Display', x: 160, y: 110 },
]
const activeTip = ref('')
const targets = shallowReactive<Record<string, HTMLElement | null>>({})

function toggle(key: string, sender: unknown) {
  const anchor = (sender as { Element?: unknown } | null)?.Element
  if (!(anchor instanceof HTMLElement) || !anchor.isConnected) return
  targets[key] = anchor
  activeTip.value = activeTip.value === key ? '' : key
}
function setOpen(key: string, value: boolean) { if (value || activeTip.value === key) activeTip.value = value ? key : '' }
</script>

<style scoped>
.typography-page { min-width: 0; }
.typography-horizontal :deep(.win-scroll-viewer-viewport) { overflow-y: hidden !important; overscroll-behavior-y: auto; }
</style>
