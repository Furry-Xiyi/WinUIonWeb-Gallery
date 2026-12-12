<template>
  <Grid Margin="0,36,0,8" Padding="12" :Background="Background" BorderBrush="{ThemeResource GalleryBorderBrush}"
    BorderThickness="1" CornerRadius="{StaticResource OverlayCornerRadius}" RowSpacing="4">
    <Grid.RowDefinitions><RowDefinition Height="Auto" /><RowDefinition Height="Auto" /><RowDefinition Height="Auto" /></Grid.RowDefinitions>
    <TextBlock :Foreground="Foreground" Style="{ThemeResource SubtitleTextBlockStyle}" :Text="Title" />
    <TextBlock Grid.Row="1" :Foreground="Foreground" Opacity="0.8" Style="{StaticResource CaptionTextBlockStyle}" :Text="Description" TextWrapping="Wrap" />
    <ContentPresenter Grid.Row="2" Margin="0,8,0,0" :HorizontalAlignment="ExampleAlignment"><slot /></ContentPresenter>
  </Grid>
</template>
<script setup lang="ts">
import { ContentPresenter } from 'winuionweb';
import { Grid } from 'winuionweb';
import { RowDefinition } from 'winuionweb';
import { TextBlock } from 'winuionweb';
withDefaults(defineProps<{ Title: string; Description: string; Background?: string; Foreground?: string; ExampleAlignment?: "Center" | "Stretch" }>(), {
  Background: '{ThemeResource GalleryBackgroundBrush}', Foreground: '{ThemeResource TextFillColorPrimaryBrush}', ExampleAlignment: 'Center'
});
</script>
