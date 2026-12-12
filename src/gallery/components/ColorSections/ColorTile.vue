<template>
  <Grid class="gallery-color-tile" :style="{ '--color-tile-fg': 'inherit' }">
    <Grid.ColumnDefinitions><ColumnDefinition Width="*" /><ColumnDefinition Width="Auto" /></Grid.ColumnDefinitions>
    <SystemBackdropElement v-if="Backdrop && Backdrop !== 'None'" Grid.ColumnSpan="2">
      <SystemBackdropElement.SystemBackdrop>
        <DesktopAcrylicBackdrop v-if="Backdrop === 'Acrylic'" />
        <MicaBackdrop v-else :Kind="Backdrop === 'MicaAlt' ? 'BaseAlt' : 'Base'" />
      </SystemBackdropElement.SystemBackdrop>
    </SystemBackdropElement>
    <Grid Padding="12" :Background="Background" RowSpacing="6">
      <Grid.RowDefinitions><RowDefinition Height="Auto" /><RowDefinition Height="Auto" /><RowDefinition Height="*" MinHeight="30" /><RowDefinition Height="Auto" /><RowDefinition Height="Auto" /></Grid.RowDefinitions>
      <Grid.ColumnDefinitions><ColumnDefinition Width="*" /><ColumnDefinition Width="Auto" /></Grid.ColumnDefinitions>
      <TextBlock :Foreground="Foreground" IsTextSelectionEnabled="True" Style="{ThemeResource BodyStrongTextBlockStyle}" :Text="ColorName" TextWrapping="WrapWholeWords" />
      <CopyButton v-if="ColorBrushName" class="color-tile-copy" :style="copyForegroundStyle" Width="30" Height="30" MinWidth="30" MinHeight="30" Padding="6" Grid.RowSpan="4" Grid.Column="1" HorizontalAlignment="Right" VerticalAlignment="Top" Background="Transparent" BorderBrush="Transparent" :Foreground="Foreground" :label="t('colorPage.copy')" :text="ColorBrushName" :copied-message="t('colorPage.copied')" @feedback="status=$event"><FontIcon Glyph="&#xE8C8;" FontSize="16" /></CopyButton>
      <TextBlock Grid.Row="1" Margin="0,-4,0,0" :Foreground="Foreground" IsTextSelectionEnabled="True" Opacity="0.8" Style="{StaticResource CaptionTextBlockStyle}" :Text="ColorExplanation" TextWrapping="WrapWholeWords" />
      <TextBlock Grid.Row="3" Grid.ColumnSpan="2" class="color-brush-name" :Foreground="Foreground" IsTextSelectionEnabled="True" Style="{StaticResource CaptionTextBlockStyle}" :Text="ColorBrushName" TextWrapping="Wrap" />
      <ContentPresenter v-if="$slots.comment" Grid.Row="4" Grid.ColumnSpan="2"><slot name="comment" /></ContentPresenter>
    </Grid>
    <Border v-if="ShowSeparator !== 'False'" Grid.Column="1" Width="1" HorizontalAlignment="Right" VerticalAlignment="Stretch" BorderBrush="{ThemeResource CardStrokeColorDefaultBrush}" BorderThickness="1" />
    <span class="copy-status" role="status">{{ status }}</span>
  </Grid>
</template>
<script setup lang="ts">
import { computed, getCurrentInstance, ref } from 'vue';
import { useI18n } from 'winuionweb/runtime';
import { Border } from 'winuionweb';
import { ColumnDefinition } from 'winuionweb';
import { ContentPresenter } from 'winuionweb';
import { Grid } from 'winuionweb';
import { FontIcon } from 'winuionweb';
import { resolveXamlValue } from 'winuionweb/runtime';
import { RowDefinition } from 'winuionweb';
import { SystemBackdropElement } from 'winuionweb';
import { DesktopAcrylicBackdrop, MicaBackdrop } from 'winuionweb/runtime';
import { TextBlock } from 'winuionweb';
import CopyButton from '../CopyButton.vue';
const props = withDefaults(defineProps<{ Background?: string; Foreground?: string; Backdrop?: string; ColorName: string; ColorBrushName?: string; ColorExplanation?: string; ShowSeparator?: string }>(), {
  Background: 'Transparent', Foreground: '{ThemeResource TextFillColorPrimaryBrush}'
});
const instance = getCurrentInstance();
const copyForegroundStyle = computed(() => {
  const foreground = String(resolveXamlValue(props.Foreground, instance) || 'inherit');
  return { '--ButtonForegroundPointerOver': foreground, '--ButtonForegroundPressed': foreground };
});
const { t } = useI18n();
const status = ref('');
</script>
<style scoped>
.copy-status { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
.color-brush-name { overflow-wrap: anywhere; }
</style>
