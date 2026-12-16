<template>
  <Page>
    <div class="gallery-item-page iconography-page">
      <div class="icon-gallery-container">
        <InfoBar class="icon-mapping-notice" Severity="Warning" :IsOpen="true" :IsClosable="false"
          :Title="t('iconography.mappingNoticeTitle')" :Message="t('iconography.mappingNoticeMessage')">
          <InfoBar.ActionButton>
            <HyperlinkButton :Content="t('iconography.reportGlyphMismatch')"
              NavigateUri="https://github.com/Furry-Xiyi/WinUIonWeb/issues/new" />
          </InfoBar.ActionButton>
        </InfoBar>
        <div class="description iconography-description-row">
          <TextBlock :Text="t(legacy ? 'iconography.description' : 'iconography.fullDescription')" TextWrapping="Wrap" />
          <HyperlinkButton :Content="t(legacy ? 'iconography.showFull' : 'iconography.showLegacy')"
            @Click="switchCatalog" />
        </div>
        <Grid class="icon-page-grid" RowSpacing="8">
          <Grid.RowDefinitions><RowDefinition Height="Auto" /><RowDefinition Height="*" /></Grid.RowDefinitions>
              <AutoSuggestBox
                v-model:Text="searchText"
                :PlaceholderText="t('iconography.search')"
                QueryIcon="Find"
                class="search-box" MinWidth="304" MaxWidth="320" HorizontalAlignment="Left"
                :aria-label="t('iconography.search')"
              />

        <ScrollViewer Grid.Row="1" class="theme-listener" HorizontalScrollBarVisibility="Auto" VerticalScrollBarVisibility="Disabled" VerticalScrollMode="Disabled" IsTabStop="True" :aria-label="t('iconography.gallery')">
          <ThemeWrapper :theme="pageTheme">
          <Grid class="icon-browser-layout" Background="{ThemeResource GalleryBackgroundBrush}" BorderBrush="{ThemeResource GalleryBorderBrush}" BorderThickness="1" CornerRadius="{StaticResource OverlayCornerRadius}">
            <Grid.ColumnDefinitions>
              <ColumnDefinition Width="*" />
              <ColumnDefinition Width="334" />
            </Grid.ColumnDefinitions>
            <VirtualizingUniformGrid Grid.Column="0" class="icons-grid" :aria-label="t('iconography.icons')" :items="filteredIcons"
              :item-key="iconKey" :item-label="iconLabel" :selected-key="selectedIcon.key"
              :item-width="96" :item-height="96" :gap="8" :padding="16" @select="selectedIcon = $event">
              <template #default="{ item }">
                <Grid class="icon-card" Width="96" Height="96" Background="{ThemeResource CardBackgroundFillColorDefaultBrush}" BorderBrush="{ThemeResource CardStrokeColorDefaultBrush}" BorderThickness="1" CornerRadius="{StaticResource ControlCornerRadius}">
                  <!-- Fixed 28×28 Viewbox from the XAML; no per-tile measurement is needed for a fixed-size FontIcon. -->
                  <div class="icon-glyph">
                    <FontIcon v-if="item.character" FontSize="28" IsTextScaleFactorEnabled="False" :FontFamily="item.family" :Glyph="item.character" />
                    <Image v-else-if="item.vector" :Source="imageSource(item.vector)" Width="28" Height="28" Stretch="Uniform" class="fluent-atlas-image" aria-hidden="true" />
                  </div>
                  <TextBlock class="icon-name" :Text="item.name" Margin="8,0,8,8" VerticalAlignment="Bottom" HorizontalAlignment="Center" Foreground="{ThemeResource TextFillColorSecondaryBrush}" Style="{StaticResource CaptionTextBlockStyle}" TextTrimming="CharacterEllipsis" TextWrapping="NoWrap" />
                </Grid>
              </template>
            </VirtualizingUniformGrid>
            <Grid Grid.Column="1" class="icon-side-panel" Background="{ThemeResource CardBackgroundFillColorDefaultBrush}" BorderBrush="{ThemeResource DividerStrokeColorDefaultBrush}" BorderThickness="1,0,0,0" CornerRadius="0,8,8,0">
              <ScrollViewer VerticalScrollMode="Auto" VerticalScrollBarVisibility="Auto" HorizontalScrollMode="Disabled" HorizontalScrollBarVisibility="Disabled" @wheel.stop>

                  <StackPanel class="icon-details" Margin="16,16,8,16" Spacing="2">
                    <div class="preview-row">
                      <CopyButton v-if="activeIcon.character || previewSvg" class="preview-box" :icon-size="48"
                        :label="t(activeIcon.character ? 'iconography.copyGlyph' : 'iconography.copySvg')" Padding="8"
                        :text="activeIcon.character || previewSvg"
                        :copied-message="t(activeIcon.character ? 'iconography.glyphCopied' : 'iconography.svgCopied')"
                        Background="{ThemeResource ControlFillColorDefaultBrush}" BorderBrush="{ThemeResource ControlStrokeColorDefaultBrush}" BorderThickness="1" CornerRadius="{StaticResource ControlCornerRadius}" @feedback="status = $event">
                        <FontIcon v-if="activeIcon.character" FontSize="48" IsTextScaleFactorEnabled="False" :FontFamily="activeIcon.family" :Glyph="activeIcon.character" />
                        <Image v-else :Source="imageSource(activeIcon.vector)" Width="48" Height="48" Stretch="Uniform" class="fluent-atlas-image" aria-hidden="true" />
                      </CopyButton>
                      <div v-else class="preview-box preview-unavailable" aria-hidden="true">—</div>
                      <div class="preview-notes">
                        <div v-if="selectedIcon.fluentOnly" class="preview-warning" :tooltipservice.tooltip="t('iconography.fluentOnlyHelp')">
                          <FontIcon FontSize="12" Glyph="&#xE7BA;" Foreground="{ThemeResource SystemFillColorCautionBrush}" aria-hidden="true" />
                          <TextBlock :Text="t('iconography.fluentOnly')" FontSize="12" TextWrapping="Wrap" Foreground="{ThemeResource SystemFillColorCautionBrush}" />
                        </div>
                        <ComboBox v-if="selectedIcon.variants?.length > 1" :ItemsSource="variantOptions"
                          :SelectedIndex="variantIndex" :aria-label="t('iconography.variant')" @SelectionChanged="chooseVariant" />
                        <TextBlock v-if="legacy && !activeIcon.character" :Text="t('iconography.missingGlyph')" FontSize="12" TextWrapping="Wrap" />
                      </div>
                    </div>

                    <div v-for="field in fields" :key="field.key" class="detail-section">
                      <div class="detail-label">{{ field.label }}</div>
                      <div class="code-row">
                        <SampleCodePresenter :Code="field.value" :SampleType="field.type" />
                        <CopyButton :label="t('iconography.copyField', { field: field.label })" :text="field.value"
                          :copied-message="t('iconography.copied', { field: field.label })" @feedback="status = $event" />
                      </div>
                    </div>
                    <div class="detail-section">
                      <div class="detail-label">SVG</div>
                      <div class="code-row svg-row">
                        <SampleCodePresenter :Code="svg || t('iconography.svgMissing')" SampleType="Inline" />
                        <Button Padding="6" MinWidth="0" MinHeight="0" :aria-label="t('iconography.svgActions')" :ToolTipService.ToolTip="t('iconography.svgActions')" :IsEnabled="!!svg">
                          <FontIcon FontSize="16" Glyph="&#xE8C8;" />
                          <Button.Flyout>
                            <MenuFlyout>
                              <MenuFlyoutItem :Text="t('iconography.copySvg')" @Click="copy(svg, t('iconography.svgCopied'))" />
                              <MenuFlyoutItem :Text="t('iconography.saveSvg')" @Click="saveSvg" />
                            </MenuFlyout>
                          </Button.Flyout>
                        </Button>
                      </div>
                    </div>
                    <div v-if="selectedIcon.tags && selectedIcon.tags.length > 0" class="detail-section">
                      <div class="detail-label">{{ t('iconography.tags') }}</div>
                      <!-- The outer details ScrollViewer owns scrolling; its wrapping ItemsView is a non-scrolling group. -->
                      <div class="tags-container" role="group" :aria-label="t('iconography.tags')">
                        <Button v-for="tag in selectedIcon.tags" :key="tag" class="tag-chip"
                          :Content="tag" Padding="8,2" MinHeight="24" MinWidth="0" CornerRadius="12"
                          Background="{ThemeResource CardBackgroundFillColorDefaultBrush}"
                          BorderBrush="{ThemeResource CardStrokeColorDefaultBrush}"
                          Foreground="{ThemeResource TextFillColorSecondaryBrush}" @Click="searchText = tag" />
                      </div>
                    </div>

                    <small v-if="activeIcon.source" class="source-name">{{ t('iconography.source', { name: activeIcon.source }) }}</small>
                    <div v-if="!selectedIcon.tags || selectedIcon.tags.length === 0" class="detail-section">
                      <div class="no-tags">{{ t('iconography.noTags') }}</div>
                    </div>
                  </StackPanel>
              </ScrollViewer>
            </Grid>
          </Grid>
          </ThemeWrapper>
        </ScrollViewer>
        </Grid>
        <span class="status" role="status">{{ status }}</span>
      </div>
    </div>
  </Page>
</template>

<script setup>
import { writeClipboardText, saveDownload } from 'winuionweb/system'
import { computed } from 'vue';
import { useI18n } from 'winuionweb/runtime';
const { t } = useI18n();
import { AutoSuggestBox } from 'winuionweb';
import { VirtualizingUniformGrid } from 'winuionweb';
import ThemeWrapper from '../../components/ThemeWrapper.vue';
import { createPageState } from '../../utils/pageState';
import { FontIcon } from 'winuionweb';
import { Page } from 'winuionweb';
import iconsData from '../samples/Iconography/IconsData.json';
import coverage from '../samples/Iconography/FluentIconCoverage.json';

import CopyButton from '../components/CopyButton.vue';
import { Button, ComboBox, HyperlinkButton, Image, InfoBar } from 'winuionweb';
import { Grid } from 'winuionweb';
import { RowDefinition } from 'winuionweb';
import { ColumnDefinition } from 'winuionweb';
import { ScrollViewer } from 'winuionweb';
import { StackPanel } from 'winuionweb';
import { TextBlock } from 'winuionweb';
import { MenuFlyout } from 'winuionweb';
import { MenuFlyoutItem } from 'winuionweb/runtime';
import SampleCodePresenter from '../../components/SampleCodePresenter.vue';
import { symbolGlyphs } from 'winuionweb/runtime';
import outlines from '../samples/Iconography/FluentOutlines.json';
import { useFluentIconography } from '../iconography/useFluentIconography';

const {
  legacy, searchText, status, filteredIcons, selectedIcon, activeIcon, switchCatalog,
  variantOptions, variantIndex, chooseVariant, imageSource, previewSvg, atlasSvg,
} = useFluentIconography(iconsData, coverage, t);
const iconKey = item => item.key;
const iconLabel = item => item.name;
const { pageTheme } = createPageState('iconography');
const fields = computed(() => {
  const { name, textGlyph, codeGlyph, family, character, vector } = activeIcon.value;
  const rows = [['iconography.iconName', name, 'Inline']];
  if (character || legacy.value) {
    const familyXaml = legacy.value ? '' : ' FontFamily="' + family + '"';
    const familyCs = legacy.value ? '' : '\nicon.FontFamily = new FontFamily("' + family + '");';
    rows.push(
      ['iconography.textGlyph', textGlyph, 'Inline'], ['iconography.codeGlyph', codeGlyph, 'CSharp'],
      ['iconography.fontXaml', '<FontIcon' + familyXaml + ' Glyph="' + textGlyph + '" />', 'XAML'],
      ['iconography.fontCsharp', 'FontIcon icon = new FontIcon();\nicon.Glyph = "' + codeGlyph + '";' + familyCs, 'CSharp'],
    );
  } else if (vector) {
    rows.push(['iconography.svgFile', name + '.svg', 'Inline']);
  }
  if (legacy.value && Object.hasOwn(symbolGlyphs, name)) rows.push(
    ['iconography.symbolXaml', '<SymbolIcon Symbol="' + name + '" />', 'XAML'],
    ['iconography.symbolCsharp', 'SymbolIcon icon = new SymbolIcon();\nicon.Symbol = Symbol.' + name + ';', 'CSharp'],
  );
  return rows.map(([key, value, type]) => ({ key, label: t(key), value, type }));
});
const svg = computed(() => {
  if (!legacy.value) return atlasSvg.value;
  const outline = outlines[selectedIcon.value.code];
  return outline ? '<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="' + outline.viewBox + '">\n  <path fill="currentColor" fill-rule="nonzero" d="' + outline.d + '" />\n</svg>' : '';
});
async function copy(value, message) {
  try {
    await writeClipboardText(value);
    status.value = message;
  } catch (error) {
    status.value = t('iconography.copyError', { reason: error instanceof Error ? error.message : String(error) });
  }
}
function saveSvg() {
  if (!svg.value) return;
  saveDownload(selectedIcon.value.name + '.svg', svg.value, 'image/svg+xml');
  status.value = t('iconography.download');
}

</script>

<style scoped>
.iconography-page { box-sizing: border-box; padding: 0 36px 36px; }
.icon-gallery-container { display: grid; grid-template-rows: auto auto minmax(0, 1fr); height: 100%; min-height: 0; }
.icon-mapping-notice { margin-top: 12px; min-width: 0; }
.description { margin: 12px 0 0; font-size: 14px; line-height: 20px; }
.iconography-description-row { display: flex; gap: 8px; align-items: center; flex-wrap: wrap; }
.iconography-description-row :deep(.win-text-block) { flex: 1 1 240px; }
.fluent-atlas-image { object-fit: contain; }
.icon-page-grid { display: grid; grid-template-rows: auto minmax(0,1fr); row-gap: 8px; min-height: 0; }
.search-box { width: 304px; margin-top: 16px; }
.theme-listener { min-height: 0; min-width: 0; }
.theme-listener :deep(.scroll-content) { height: 100%; }
/* WinUI Gallery App.xaml aliases used by Styles/Grid.xaml. */
.icon-browser-layout {
  --GalleryBackgroundBrush: var(--SolidBackgroundFillColorBaseBrush);
  --GalleryBorderBrush: var(--CardStrokeColorDefaultBrush);
}
@media (forced-colors: active) {
  .icon-browser-layout { --GalleryBackgroundBrush: Canvas; --GalleryBorderBrush: Canvas; }
}
.icon-browser-layout { height: 100%; min-width: 436px; overflow: hidden; box-sizing: border-box; color: var(--TextFillColorPrimaryBrush); }
.icon-card { box-sizing: border-box; }
.icon-glyph { display: grid; place-items: center; width: 28px; height: 28px; margin-bottom: 16px; justify-self: center; align-self: center; }
.icons-grid { --ItemContainerSelectedBackground: transparent; --ItemContainerSelectedPointerOverBackground: transparent; --ItemContainerSelectedPressedBackground: transparent; }
.icon-card :deep(.icon-name) { width: max-content; max-width: 78px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.icon-side-panel { min-height: 0; min-width: 0; overflow: hidden; }
.code-row { display: flex; align-items: center; gap: 8px; }
.preview-row { display: grid; grid-template-columns: 66px minmax(0, 1fr); align-items: start; column-gap: 8px; margin-bottom: 24px; }
.preview-row :deep(.preview-box) { box-sizing: border-box; width: 66px; min-width: 66px; height: 66px; min-height: 66px; justify-content: center; }
.preview-unavailable { display: grid; place-items: center; border: 1px solid var(--ControlStrokeColorDefaultBrush); border-radius: var(--ControlCornerRadius); background: var(--ControlFillColorDefaultBrush); color: var(--TextFillColorSecondaryBrush); }
.preview-notes { min-width: 0; padding-top: 4px; }
.preview-warning { display: grid; grid-template-columns: 12px minmax(0, 1fr); align-items: center; gap: 8px; color: var(--SystemFillColorCautionBrush); }
/* Keep the XAML icon box; do not clip antialiased ink at its line-box edge. */
.preview-row :deep(.win-font-icon), .preview-row :deep(.win-font-icon-glyph),
.icon-glyph :deep(.win-font-icon), .icon-glyph :deep(.win-font-icon-glyph) { overflow: visible; }
.tags-container { display: flex; flex-wrap: wrap; gap: 4px; padding: 8px 0 4px; min-width: 0; }
.tags-container :deep(.tag-chip) { font-size: 12px; line-height: 16px; }
.detail-section { margin-bottom: 8px; }
.source-name, .detail-label, .no-tags { color: var(--TextFillColorSecondaryBrush); font-size: 12px; line-height: 16px; }
.source-name { overflow-wrap: anywhere; }
.code-row { min-height: 32px; justify-content: space-between; }
.code-row pre { min-width: 0; overflow: hidden; overflow-wrap: anywhere; white-space: pre-wrap; }
.code-row pre.is-inline { white-space: nowrap; }
.code-row > :last-child { flex: 0 0 auto; }
.svg-row > :first-child { flex: 1 1 0; overflow: hidden; }
.status { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
@media (max-width: 640px) { .iconography-page { padding: 0 16px 16px; } }
</style>
