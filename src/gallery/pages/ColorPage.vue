<template>
  <div class="gallery-item-page color-gallery-page">
    <Grid class="color-xaml-grid" VerticalAlignment="Stretch">
        <Grid.RowDefinitions><RowDefinition Height="Auto" /><RowDefinition Height="Auto" /><RowDefinition Height="Auto" /><RowDefinition Height="*" /></Grid.RowDefinitions>
      <TextBlock Grid.Row="0" :Text="t('colorPage.intro')" TextWrapping="Wrap" />
      <SampleCodePresenter Grid.Row="1" class="color-example" :Code="example" SampleType="XAML" />
      <SelectorBar Grid.Row="2" :Items="selectorItems" :SelectedItem="selectorItems[selectedSection]"
        :aria-label="t('colorPage.categories')" @SelectionChanged="changed" class="color-selector" />
      <ScrollViewer Grid.Row="3" class="color-section-scroll" VerticalScrollBarVisibility="Auto" VerticalScrollMode="Auto" HorizontalScrollMode="Disabled">
        <ThemeWrapper :theme="pageTheme">
          <Frame ref="sectionFrame" class="color-section-content" :IsNavigationStackEnabled="false" />
        </ThemeWrapper>
      </ScrollViewer>
    </Grid>
  </div>
</template>

<script setup lang="ts">
import { defineComponent, h, onMounted, provide, ref } from "vue";
import { useI18n } from 'winuionweb/runtime';
import { createPageState } from "../../utils/pageState";
import { Frame } from 'winuionweb';
import { createSlideNavigationTransitionInfo, createSuppressNavigationTransitionInfo } from 'winuionweb/runtime';
import { Grid } from 'winuionweb';
import { RowDefinition } from 'winuionweb';
import { TextBlock } from 'winuionweb';
import ThemeWrapper from "../../components/ThemeWrapper.vue";
import { ScrollViewer } from 'winuionweb';
import { SelectorBar } from 'winuionweb';
import SampleCodePresenter from "../../components/SampleCodePresenter.vue";
import TextColorSection from '../components/ColorSections/TextSection.vue';
import FillColorSection from '../components/ColorSections/FillSection.vue';
import StrokeColorSection from '../components/ColorSections/StrokeSection.vue';
import BackgroundColorSection from '../components/ColorSections/BackgroundSection.vue';
import SignalColorSection from '../components/ColorSections/SignalSection.vue';
import HighContrastColorSection from '../components/ColorSections/HighContrastSection.vue';
import { systemBackdropHostAdapterKey } from 'winuionweb/windowing';
import { createGalleryBackdropAdapter } from '../../utils/windowsBackdrop';
const desktopPreview = createGalleryBackdropAdapter(window, true);
if (desktopPreview) provide(systemBackdropHostAdapterKey, desktopPreview);
const { t } = useI18n();
const { pageTheme } = createPageState("colors");
const example = '<TextBlock Text="..." Foreground="{ThemeResource TextFillColorPrimaryBrush}" />';
const sections = [TextColorSection, FillColorSection, StrokeColorSection, BackgroundColorSection, SignalColorSection, HighContrastColorSection]
  .map(section => defineComponent({ inheritAttrs: false, setup: () => () => h(section) }));
const sectionFrame = ref<InstanceType<typeof Frame> | null>(null);
const selectorItems = ["text", "fill", "stroke", "background", "signal", "contrast"].map(key => ({ Text: t("colorPage." + key) }));
const selectedSection = ref(0);
onMounted(() => {
  sectionFrame.value?.Navigate(sections[0]!, null, createSuppressNavigationTransitionInfo());
});
function changed(sender: { Items: unknown[]; SelectedItem: unknown }) {
  const index = sender.Items.indexOf(sender.SelectedItem);
  const section = sections[index];
  if (!section || index === selectedSection.value) return;

  const effect = index > selectedSection.value ? "FromRight" : "FromLeft";
  if (sectionFrame.value?.Navigate(section, null, createSlideNavigationTransitionInfo(effect))) {
    selectedSection.value = index;
  }
}
</script>

<style scoped>
.color-gallery-page { height: 100%; box-sizing: border-box; min-height: 0; padding: 12px 36px 0; }
.color-xaml-grid { height: 100%; }
.color-gallery-page :deep(.gallery-color-cards) { overflow: hidden; }
.color-example { margin-top: 16px; }
.color-selector { margin-left: -12px; max-width: calc(100% + 12px); }
.color-section-scroll { min-height: 0; margin-inline: -36px; }
.color-section-content { padding: 0 36px 36px; min-width: 0; color: var(--TextFillColorPrimaryBrush); --GalleryBackgroundBrush: var(--SolidBackgroundFillColorBaseBrush); --GalleryBorderBrush: var(--CardStrokeColorDefaultBrush); }
@media (max-width: 640px) {
  .color-gallery-page { padding-inline: 16px; }
  .color-section-scroll { margin-inline: -16px; }
  .color-section-content { padding-inline: 16px; }
}
</style>
