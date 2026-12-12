<template>
  <Border class="win-home-header-tile" CornerRadius="{StaticResource OverlayCornerRadius}" BorderThickness="1"
          Background="{ThemeResource CardBackgroundFillColorDefaultBrush}"
          BorderBrush="{ThemeResource CardStrokeColorDefaultBrush}">
    <HyperlinkButton class="win-home-header-tile-link" Padding="16" CornerRadius="{StaticResource OverlayCornerRadius}"
                     HorizontalContentAlignment="Stretch" VerticalContentAlignment="Top"
                     :NavigateUri="Link" TargetName="_blank">
      <StackPanel class="win-home-header-tile-content" Spacing="8">
        <StackPanel Orientation="Horizontal" HorizontalAlignment="Left" AutomationProperties.AccessibilityView="Raw">
          <slot />
        </StackPanel>
        <TextBlock :Text="Title" Style="{StaticResource BodyStrongTextBlockStyle}" TextWrapping="Wrap"
                   Foreground="{ThemeResource TextFillColorPrimaryBrush}" />
        <TextBlock :Text="Description" Style="{StaticResource CaptionTextBlockStyle}" TextWrapping="Wrap"
                   Foreground="{ThemeResource TextFillColorSecondaryBrush}" />
      </StackPanel>
    </HyperlinkButton>
  </Border>
</template>

<script lang="ts">
import { defineComponent } from 'vue'
const Source = defineComponent({ name: 'HomeHeaderTile.Source', setup: () => () => null })
export default { Source }
</script>

<script setup lang="ts">
import { Border, HyperlinkButton, StackPanel, TextBlock } from 'winuionweb'
defineProps<{ Title: string; Description: string; Link: string }>()
</script>

<style scoped>
.win-home-header-tile { min-width: 0; align-self: stretch; }
.win-home-header-tile-link { width: 100%; height: 100%; white-space: normal; }
.win-home-header-tile-content { width: 100%; min-width: 0; text-align: left; }
.win-home-header-tile-content :deep(.win-text-block) { overflow-wrap: anywhere; }
</style>
