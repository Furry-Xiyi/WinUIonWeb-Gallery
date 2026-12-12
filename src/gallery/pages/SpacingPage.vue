<!-- Adapted from Microsoft WinUI Gallery (MIT), 07ff476140efb9ed8de5e4778160b34d8bbf358f. -->
<template>
<Page>
  <ScrollViewer class="gallery-page-scroll" VerticalScrollBarVisibility="Auto" VerticalScrollMode="Auto" HorizontalScrollMode="Disabled" HorizontalScrollBarVisibility="Disabled">
    <Grid :ref="registerRoot" class="gallery-item-page design-guidance-page">
        <Grid.RowDefinitions>
            <RowDefinition Height="Auto" />
            <RowDefinition Height="Auto" />
            <RowDefinition Height="*" />
        </Grid.RowDefinitions>
        <RichTextBlock>
            <Paragraph>
                <Run :Text="t('design.spacing.intro')" />
                <Run Text=" " />
                <Run :Text="t('design.spacing.grid')" />
                <LineBreak />
                <Run :Text="t('design.spacing.examples')" />
            </Paragraph>
        </RichTextBlock>
        <ScrollView class="design-horizontal spacing-illustrations" Grid.Row="1" Margin="0,24,0,0" ContentOrientation="Horizontal" HorizontalScrollMode="Auto" HorizontalScrollBarVisibility="Auto" VerticalScrollMode="Disabled" VerticalScrollBarVisibility="Hidden" IgnoredInputKinds="Touch,Pen">
            <StackPanel
                Margin="0,0,0,16"
                Orientation="Horizontal"
                Spacing="36">
                <Grid VerticalAlignment="Top" RowSpacing="12">
                    <Grid.RowDefinitions>
                        <RowDefinition Height="Auto" />
                        <RowDefinition Height="*" />
                    </Grid.RowDefinitions>
                    <TextBlock
                        HorizontalAlignment="Center"
                        Style="{StaticResource SubtitleTextBlockStyle}"
                        :Text="t('design.spacing.cards')" />
                    <Image Grid.Row="1" :Source="cardsImage" Width="562" Height="506" v-bind="{ 'AutomationProperties.Name': t('design.spacing.cardsAlt'), alt: t('design.spacing.cardsAlt') }" />
                </Grid>
                <Grid VerticalAlignment="Top" RowSpacing="12">
                    <Grid.RowDefinitions>
                        <RowDefinition Height="Auto" />
                        <RowDefinition Height="*" />
                    </Grid.RowDefinitions>
                    <TextBlock
                        HorizontalAlignment="Center"
                        Style="{StaticResource SubtitleTextBlockStyle}"
                        :Text="t('design.spacing.form')" />
                    <Image Grid.Row="1" :Source="dialogImage" Width="586" Height="523" v-bind="{ 'AutomationProperties.Name': t('design.spacing.formAlt'), alt: t('design.spacing.formAlt') }" />
                </Grid>
            </StackPanel>
        </ScrollView>

        <Grid
            Grid.Row="2"
            Margin="0,36,0,0"
            class="design-tile-grid" BorderThickness="1" CornerRadius="{StaticResource OverlayCornerRadius}">
            <DesignResourceTable Kind="Spacing" class="design-horizontal" :Text="spacingText" />
        </Grid>
    </Grid>
  </ScrollViewer>
</Page>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { DesignResourceTable, useI18n } from 'winuionweb'
import { useDesignIllustrationTheme } from '../samples/DesignGuidance/useDesignIllustrationTheme'
import { createPageState } from '../../utils/pageState'
import cardslight from '../samples/DesignGuidance/assets/Cards.light.png'
import cardsdark from '../samples/DesignGuidance/assets/Cards.dark.png'
import dialoglight from '../samples/DesignGuidance/assets/Dialog.light.png'
import dialogdark from '../samples/DesignGuidance/assets/Dialog.dark.png'
const { t } = useI18n()
const spacingText = (key: string) => t('design.spacing.' + key)
const { pageTheme } = createPageState('spacing', { inheritTheme: true })
const { dark, registerRoot } = useDesignIllustrationTheme(pageTheme)
const cardsImage = computed(() => dark.value ? cardsdark : cardslight)
const dialogImage = computed(() => dark.value ? dialogdark : dialoglight)
</script>

<style scoped>
.design-guidance-page { min-width: 0; }
/* Child panels expose only horizontal overflow. Vertical gestures chain to the
   Gallery page viewport, even when the pointer is over a diagram or table. */
.design-horizontal :deep(.win-scroll-viewer-viewport),
.design-horizontal :deep(.win-scroll-presenter) { overflow-y: hidden !important; overscroll-behavior-y: auto; }
.spacing-illustrations { width: 100%; min-width: 0; }
.design-tile-grid { background: var(--GalleryBackgroundBrush, var(--SolidBackgroundFillColorBaseBrush)); border-color: var(--GalleryBorderBrush, var(--CardStrokeColorDefaultBrush)); }
</style>
