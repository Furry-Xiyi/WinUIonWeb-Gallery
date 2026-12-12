<!-- Adapted from Microsoft WinUI Gallery (MIT), 07ff476140efb9ed8de5e4778160b34d8bbf358f. -->
<template>
<Page>
  <ScrollViewer class="gallery-page-scroll" VerticalScrollBarVisibility="Auto" VerticalScrollMode="Auto" HorizontalScrollMode="Disabled" HorizontalScrollBarVisibility="Disabled">
    <Grid class="gallery-item-page design-guidance-page">
        <Grid.RowDefinitions>
            <RowDefinition Height="Auto" />
            <RowDefinition Height="*" />
        </Grid.RowDefinitions>
        <RichTextBlock>
            <Paragraph>
                <Run :Text="t('design.geometry.intro')" />
                <Run Text=" " />
                <Run :Text="t('design.geometry.reference')" />
                <Run Text=" " />
                <Run FontStyle="Italic" :Text="inlineExample" />
            </Paragraph>
        </RichTextBlock>
        <ControlExample :XamlSource="example" :Theme="pageTheme"
            x:Name="Example1"
            Grid.Row="1"
            HorizontalContentAlignment="Stretch">
            <StackPanel HorizontalAlignment="Stretch" Orientation="Vertical">
                <ScrollViewer class="design-horizontal" HorizontalScrollBarVisibility="Auto" HorizontalScrollMode="Auto" VerticalScrollBarVisibility="Hidden">
                    <Canvas
                        :ref="registerRoot"
                        Width="505"
                        Height="271"
                        HorizontalAlignment="Left">
                        <Image
                            Height="271"
                            Canvas.ZIndex="0"
                            :Source="headerImage" Width="505" />

                        <!--  Overlay teaching tip  -->
                        <Button
                            x:Name="ShowGeometryButton1"
                            Canvas.Left="16"
                            Canvas.Top="16"
                            Padding="4"
                            :aria-label="t('design.geometry.show')"
                            Canvas.ZIndex="1"
                            @Click="toggle(1, $event)"
                            ToolTipService.ToolTip="8px">
                            <FontIcon FontSize="16" Glyph="&#xE946;" />
                        </Button>
                        <TeachingTip Width="208" Background="{ThemeResource TeachingTipTransientBackground}"
                            x:Name="ShowGeometryInfoTooltip1"
                            Title="8px"
                            Subtitle="OverlayCornerRadius"
                            :Target="targets[1]" :IsOpen="openTip === 1" @update:IsOpen="setOpen(1, $event)" />

                        <!--  0 Teaching tip  -->
                        <Button
                            x:Name="ShowGeometryButton2"
                            Canvas.Left="16"
                            Canvas.Top="148"
                            Padding="4"
                            :aria-label="t('design.geometry.show')"
                            Canvas.ZIndex="1"
                            @Click="toggle(2, $event)"
                            v-bind:[tooltipKey]="t('design.geometry.body')">
                            <FontIcon FontSize="16" Glyph="&#xE946;" />
                        </Button>
                        <TeachingTip Width="208" Background="{ThemeResource TeachingTipTransientBackground}"
                            x:Name="ShowGeometryInfoTooltip2"
                            Title="0px"
                            :Target="targets[2]" :IsOpen="openTip === 2" @update:IsOpen="setOpen(2, $event)" />

                        <!--  Control Teaching tip  -->
                        <Button
                            x:Name="ShowGeometryButton3"
                            Canvas.Left="240"
                            Canvas.Top="168"
                            Padding="4"
                            :aria-label="t('design.geometry.show')"
                            Canvas.ZIndex="1"
                            @Click="toggle(3, $event)"
                            ToolTipService.ToolTip="4px">
                            <FontIcon FontSize="16" Glyph="&#xE946;" />
                        </Button>
                        <TeachingTip Width="208" Background="{ThemeResource TeachingTipTransientBackground}"
                            x:Name="ShowGeometryInfoTooltip3"
                            Title="4px"
                            Subtitle="ControlCornerRadius"
                            :Target="targets[3]" :IsOpen="openTip === 3" @update:IsOpen="setOpen(3, $event)" />
                    </Canvas>
                </ScrollViewer>

                <ScrollViewer class="design-horizontal" HorizontalScrollBarVisibility="Auto" HorizontalScrollMode="Auto" VerticalScrollBarVisibility="Hidden">
                    <StackPanel MinWidth="536">
                        <Grid Margin="0,48,0,24" HorizontalAlignment="Stretch">
                            <Grid.ColumnDefinitions>
                                <ColumnDefinition Width="148" />
                                <ColumnDefinition Width="*" MaxWidth="400" />
                                <ColumnDefinition Width="112" />
                            </Grid.ColumnDefinitions>
                            <TextBlock
                                Margin="16,0,0,0"
                                Foreground="{ThemeResource TextFillColorSecondaryBrush}"
                                Style="{StaticResource CaptionTextBlockStyle}"
                                :Text="t('design.geometry.radius')" />
                            <TextBlock
                                Grid.Column="1"
                                Foreground="{ThemeResource TextFillColorSecondaryBrush}"
                                Style="{StaticResource CaptionTextBlockStyle}"
                                :Text="t('design.geometry.usage')" />
                            <TextBlock
                                Grid.Column="2"
                                Foreground="{ThemeResource TextFillColorSecondaryBrush}"
                                Style="{StaticResource CaptionTextBlockStyle}"
                                :Text="t('design.geometry.style')" />
                        </Grid>
                        <Grid MinHeight="68" CornerRadius="{StaticResource ControlCornerRadius}" HorizontalAlignment="Stretch" Background="{ThemeResource CardBackgroundFillColorDefaultBrush}">
                            <Grid.ColumnDefinitions>
                                <ColumnDefinition Width="148" />
                                <ColumnDefinition Width="*" MaxWidth="400" />
                                <ColumnDefinition Width="160" />
                                <ColumnDefinition Width="Auto" />
                            </Grid.ColumnDefinitions>
                            <StackPanel Orientation="Horizontal" Spacing="12">
                                <Border
                                    Grid.Column="1"
                                    Width="20"
                                    Height="20"
                                    Margin="16,0,0,0"
                                    Background="{ThemeResource AccentFillColorDefaultBrush}"
                                    CornerRadius="{StaticResource OverlayCornerRadius}" />
                                <TextBlock VerticalAlignment="Center" Text="8px" />
                            </StackPanel>
                            <TextBlock
                                Grid.Column="1"
                                VerticalAlignment="Center"
                                Style="{StaticResource CaptionTextBlockStyle}"
                                :Text="t('design.geometry.overlay')" />
                            <TextBlock
                                Grid.Column="2"
                                VerticalAlignment="Center"
                                FontFamily="Consolas"
                                IsTextSelectionEnabled="True"
                                Style="{StaticResource CaptionTextBlockStyle}"
                                Text="OverlayCornerRadius" />
                            <Button 
                                x:Name="CopyOverlayResourceToClipboardButton"
                                Grid.Column="3"
                                Margin="4,2,8,0"
                                @Click="copy('OverlayCornerRadius')"
                                Width="32" Height="32" MinWidth="0" MinHeight="0" Padding="0" Style="{StaticResource SubtleButtonStyle}"
                                v-bind:[tooltipKey]="t('design.geometry.copy')" :aria-label="t('design.geometry.copy')" ><CopyFeedbackIcon :sequence="copySequence['OverlayCornerRadius']" :size="16" /></Button>
                        </Grid>
                        <Grid MinHeight="68" CornerRadius="{StaticResource ControlCornerRadius}" HorizontalAlignment="Stretch">
                            <Grid.ColumnDefinitions>
                                <ColumnDefinition Width="148" />
                                <ColumnDefinition Width="*" MaxWidth="400" />
                                <ColumnDefinition Width="160" />
                                <ColumnDefinition Width="Auto" />
                            </Grid.ColumnDefinitions>

                            <StackPanel Orientation="Horizontal" Spacing="12">
                                <Border
                                    Grid.Column="1"
                                    Width="20"
                                    Height="20"
                                    Margin="16,0,0,0"
                                    Background="{ThemeResource AccentFillColorDefaultBrush}"
                                    CornerRadius="{StaticResource ControlCornerRadius}" />
                                <TextBlock VerticalAlignment="Center" Text="4px" />
                            </StackPanel>
                            <TextBlock
                                Grid.Column="1"
                                VerticalAlignment="Center"
                                Style="{StaticResource CaptionTextBlockStyle}"
                                :Text="t('design.geometry.control')" />
                            <TextBlock
                                Grid.Column="2"
                                VerticalAlignment="Center"
                                FontFamily="Consolas"
                                IsTextSelectionEnabled="True"
                                Style="{StaticResource CaptionTextBlockStyle}"
                                Text="ControlCornerRadius" />
                            <Button 
                                x:Name="CopyControlResourceToClipboardButton"
                                Grid.Column="3"
                                Margin="4,2,8,0"
                                @Click="copy('ControlCornerRadius')"
                                Width="32" Height="32" MinWidth="0" MinHeight="0" Padding="0" Style="{StaticResource SubtleButtonStyle}"
                                v-bind:[tooltipKey]="t('design.geometry.copy')" :aria-label="t('design.geometry.copy')" ><CopyFeedbackIcon :sequence="copySequence['ControlCornerRadius']" :size="16" /></Button>
                        </Grid>
                        <Grid MinHeight="68" CornerRadius="{StaticResource ControlCornerRadius}" HorizontalAlignment="Stretch" Background="{ThemeResource CardBackgroundFillColorDefaultBrush}">
                            <Grid.ColumnDefinitions>
                                <ColumnDefinition Width="148" />
                                <ColumnDefinition Width="*" MaxWidth="400" />
                                <ColumnDefinition Width="160" />
                                <ColumnDefinition Width="Auto" />
                            </Grid.ColumnDefinitions>

                            <StackPanel Orientation="Horizontal" Spacing="12">
                                <Border
                                    Grid.Column="1"
                                    Width="20"
                                    Height="20"
                                    Margin="16,0,0,0"
                                    Background="{ThemeResource AccentFillColorDefaultBrush}" />
                                <TextBlock VerticalAlignment="Center" Text="0px" />
                            </StackPanel>
                            <TextBlock
                                Grid.Column="1"
                                VerticalAlignment="Center"
                                Style="{StaticResource CaptionTextBlockStyle}"
                                :Text="t('design.geometry.straight')" />
                            <TextBlock
                                Grid.Column="2"
                                VerticalAlignment="Center"
                                FontFamily="Consolas"
                                Style="{StaticResource CaptionTextBlockStyle}"
                                :Text="t('design.geometry.na')" />
                        </Grid>
                    </StackPanel>
                </ScrollViewer>
            </StackPanel>
        </ControlExample>
    </Grid>
  </ScrollViewer>
</Page>
</template>

<script setup lang="ts">
import { computed, ref, shallowReactive } from 'vue'
import { CopyFeedbackIcon, useI18n } from 'winuionweb'
import { writeClipboardText } from 'winuionweb/system'
import { useDesignIllustrationTheme } from '../samples/DesignGuidance/useDesignIllustrationTheme'
import { createPageState } from '../../utils/pageState'
import ControlExample from '../../components/ControlExample.vue'
import geometrylight from '../samples/DesignGuidance/assets/Geometry.light.png'
import geometrydark from '../samples/DesignGuidance/assets/Geometry.dark.png'
const { t } = useI18n()
const tooltipKey = 'ToolTipService.ToolTip'
const { pageTheme } = createPageState('geometry', { inheritTheme: true })
const { dark, registerRoot } = useDesignIllustrationTheme(pageTheme)
const headerImage = computed(() => dark.value ? geometrydark : geometrylight)
const example = "<Grid CornerRadius=\"{StaticResource OverlayCornerRadius}\"/>\n<Grid CornerRadius=\"{StaticResource ControlCornerRadius}\"/>"
const inlineExample = 'CornerRadius="{StaticResource ControlCornerRadius}".'
const targets = shallowReactive<Record<number, HTMLElement | null>>({})

const openTip = ref(0)
const toggle = (key: number, sender: unknown) => {
  const anchor = (sender as { Element?: unknown } | null)?.Element
  if (!(anchor instanceof HTMLElement) || !anchor.isConnected) return
  targets[key] = anchor
  openTip.value = openTip.value === key ? 0 : key
}
const setOpen = (index: number, value: boolean) => { if (value || openTip.value === index) openTip.value = value ? index : 0 }
const copySequence = shallowReactive<Record<string, number>>({ OverlayCornerRadius: 0, ControlCornerRadius: 0 })
async function copy(key: string) {
  try { await writeClipboardText(key); copySequence[key] = (copySequence[key] ?? 0) + 1 }
  catch { /* Clipboard access is controlled by the host. */ }
}
</script>

<style scoped>
.design-guidance-page { min-width: 0; }
/* Child panels expose only horizontal overflow. Vertical gestures chain to the
   Gallery page viewport, even when the pointer is over a diagram or table. */
.design-horizontal :deep(.win-scroll-viewer-viewport),
.design-horizontal :deep(.win-scroll-presenter) { overflow-y: hidden !important; overscroll-behavior-y: auto; }
.design-tile-grid { background: var(--GalleryBackgroundBrush, var(--SolidBackgroundFillColorBaseBrush)); border-color: var(--GalleryBorderBrush, var(--CardStrokeColorDefaultBrush)); }
</style>
