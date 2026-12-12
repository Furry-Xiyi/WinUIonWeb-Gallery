<template>
  <Grid class="sample-titlebar-window" :style="{ '--sample-overlay-fallback': TitleBar.BarHeight + 'px' }" :Background="Mica ? 'Transparent' : '{ThemeResource SolidBackgroundFillColorBaseBrush}'">
    <Grid :class="{ 'sample-titlebar-content-inset': TitleBar.ContentInset > 0 }">
      <TextBlock :Text="Body" HorizontalAlignment="Center" VerticalAlignment="Center"
        TextWrapping="Wrap" Margin="20" FontSize="16" />
    </Grid>
    <Grid class="sample-titlebar-drag" VerticalAlignment="Top"
      :Background="TitleBar.BarBackground">
      <TextBlock v-if="TitleBar.ShowLabel" :Text="Title" :Foreground="TitleBar.BarForeground" VerticalAlignment="Center"
        FontSize="12" Margin="12,0,12,0" TextTrimming="CharacterEllipsis" />
    </Grid>
  </Grid>
</template>

<script setup lang="ts">
import { Grid, TextBlock } from 'winuionweb'

defineProps<{
  Mica: boolean
  Body: string
  Title: string
  TitleBar: { BarHeight: number; BarBackground: string; BarForeground: string; ContentInset: number; ShowLabel: boolean }
}>()
</script>

<style scoped>
.sample-titlebar-window { width: 100%; height: 100%; }
.sample-titlebar-content-inset { margin-top: env(titlebar-area-height, var(--sample-overlay-fallback)); }
.sample-titlebar-drag {
  height: env(titlebar-area-height, var(--sample-overlay-fallback));
  app-region: drag;
  -webkit-app-region: drag;
  padding-inline-end: max(0px, calc(100vw - env(titlebar-area-width, 100vw)));
}
@media (forced-colors: active) {
  .sample-titlebar-content-inset { margin-top: env(titlebar-area-height, var(--sample-overlay-fallback)); }
.sample-titlebar-drag {
  height: env(titlebar-area-height, var(--sample-overlay-fallback)); background: Canvas !important; }
  .sample-titlebar-drag :deep(.win-text-block) { color: CanvasText !important; }
}
</style>


