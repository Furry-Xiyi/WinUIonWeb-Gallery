<!-- Generated from Microsoft WinUI Gallery XAML. See docs/reference/WinUI-Gallery/Color/LICENSE. -->
<template>
  <StackPanel Spacing="4">
    <ColorPageExample :Title="tr('Text')" Background="{ThemeResource SolidBackgroundFillColorQuarternaryBrush}" :Description="tr('For UI labels and static text.')">
      <TextBlock FontSize="42" FontWeight="SemiBold" :Text="tr('Aa')" />
    </ColorPageExample>
    <Grid class="gallery-color-cards" Background="{ThemeResource GalleryBackgroundBrush}" BorderBrush="{ThemeResource GalleryBorderBrush}" BorderThickness="1" CornerRadius="{StaticResource OverlayCornerRadius}">
      <Grid.ColumnDefinitions>
        <ColumnDefinition Width="*" />
        <ColumnDefinition Width="*" />
        <ColumnDefinition Width="*" />
        <ColumnDefinition Width="*" />
      </Grid.ColumnDefinitions>
      <ColorTile Background="{ThemeResource TextFillColorPrimaryBrush}" ColorBrushName="TextFillColorPrimaryBrush" :ColorExplanation="tr('Rest or Hover')" :ColorName="tr('Text / Primary')" Foreground="{ThemeResource TextOnAccentFillColorPrimaryBrush}" ShowSeparator="False" />
      <ColorTile Grid.Column="1" Background="{ThemeResource TextFillColorSecondaryBrush}" ColorBrushName="TextFillColorSecondaryBrush" :ColorExplanation="tr('Rest or Hover')" :ColorName="tr('Text / Secondary')" Foreground="{ThemeResource TextOnAccentFillColorPrimaryBrush}" ShowSeparator="False" />
      <ColorTile Grid.Column="2" Background="{ThemeResource TextFillColorTertiaryBrush}" ColorBrushName="TextFillColorTertiaryBrush" :ColorExplanation="tr('Pressed only (not accessible)')" :ColorName="tr('Text / Tertiary')" Foreground="{ThemeResource TextOnAccentFillColorPrimaryBrush}" ShowSeparator="False" />
      <ColorTile Grid.Column="3" Background="{ThemeResource TextFillColorDisabledBrush}" ColorBrushName="TextFillColorDisabledBrush" :ColorExplanation="tr('Disabled only (not accessible)')" :ColorName="tr('Text / Disabled')" Foreground="{ThemeResource TextFillColorPrimaryBrush}" ShowSeparator="False" />
    </Grid>
    <ColorPageExample :Title="tr('Accent Text')" Background="{ThemeResource SolidBackgroundFillColorQuarternaryBrush}" :Description="tr('Recommended for links.')">
      <TextBlock FontSize="42" FontWeight="SemiBold" Foreground="{ThemeResource AccentTextFillColorPrimaryBrush}" :Text="tr('Aa')" />
    </ColorPageExample>
    <Grid class="gallery-color-cards" Background="{ThemeResource GalleryBackgroundBrush}" BorderBrush="{ThemeResource GalleryBorderBrush}" BorderThickness="1" CornerRadius="{StaticResource OverlayCornerRadius}">
      <Grid.ColumnDefinitions>
        <ColumnDefinition Width="*" />
        <ColumnDefinition Width="*" />
        <ColumnDefinition Width="*" />
        <ColumnDefinition Width="*" />
      </Grid.ColumnDefinitions>
      <ColorTile Background="{ThemeResource AccentTextFillColorPrimaryBrush}" ColorBrushName="AccentTextFillColorPrimaryBrush" :ColorExplanation="tr('Rest or Hover')" :ColorName="tr('Accent Text / Primary')" Foreground="{ThemeResource TextOnAccentFillColorPrimaryBrush}" ShowSeparator="False" />
      <ColorTile Grid.Column="1" Background="{ThemeResource AccentTextFillColorSecondaryBrush}" ColorBrushName="AccentTextFillColorSecondaryBrush" :ColorExplanation="tr('Rest or Hover')" :ColorName="tr('Accent Text / Secondary')" Foreground="{ThemeResource TextOnAccentFillColorPrimaryBrush}" ShowSeparator="False" />
      <ColorTile Grid.Column="2" Background="{ThemeResource AccentTextFillColorTertiaryBrush}" ColorBrushName="AccentTextFillColorTertiaryBrush" :ColorExplanation="tr('Pressed only (not accessible)')" :ColorName="tr('Accent Text / Tertiary')" Foreground="{ThemeResource TextOnAccentFillColorPrimaryBrush}" ShowSeparator="False" />
      <ColorTile Grid.Column="3" Background="{ThemeResource AccentTextFillColorDisabledBrush}" ColorBrushName="AccentTextFillColorDisabledBrush" :ColorExplanation="tr('Disabled only (not accessible)')" :ColorName="tr('Accent Text / Disabled')" Foreground="{ThemeResource TextFillColorPrimaryBrush}" ShowSeparator="False" />
    </Grid>
    <ColorPageExample :Title="tr('Text On Accent')" Background="{ThemeResource AccentFillColorDefaultBrush}" :Description="tr('Used for text on accent colored controls or fills.')" Foreground="{ThemeResource TextOnAccentFillColorPrimaryBrush}">
      <TextBlock FontSize="42" FontWeight="SemiBold" Foreground="{ThemeResource TextOnAccentFillColorPrimaryBrush}" :Text="tr('Aa')" />
    </ColorPageExample>
    <Grid class="gallery-color-cards" Background="{ThemeResource GalleryBackgroundBrush}" BorderBrush="{ThemeResource GalleryBorderBrush}" BorderThickness="1" CornerRadius="{StaticResource OverlayCornerRadius}">
      <Grid.ColumnDefinitions>
        <ColumnDefinition Width="*" />
        <ColumnDefinition Width="*" />
      </Grid.ColumnDefinitions>
      <ColorTile Background="{ThemeResource TextOnAccentFillColorPrimaryBrush}" ColorBrushName="TextOnAccentFillColorPrimaryBrush" :ColorExplanation="tr('Rest or Hover')" :ColorName="tr('Text on Accent / Primary')" Foreground="{ThemeResource TextFillColorPrimaryBrush}" />
      <ColorTile Grid.Column="2" Background="{ThemeResource TextOnAccentFillColorSecondaryBrush}" ColorBrushName="TextOnAccentFillColorSecondaryBrush" :ColorExplanation="tr('Pressed only (not accessible)')" :ColorName="tr('Text on Accent / Secondary')" Foreground="{ThemeResource TextFillColorPrimaryBrush}" ShowSeparator="False" />
    </Grid>
    <Grid class="gallery-color-cards" Background="{ThemeResource GalleryBackgroundBrush}" BorderBrush="{ThemeResource GalleryBorderBrush}" BorderThickness="1" CornerRadius="{StaticResource OverlayCornerRadius}">
      <Grid.ColumnDefinitions>
        <ColumnDefinition Width="*" />
        <ColumnDefinition Width="*" />
      </Grid.ColumnDefinitions>
      <ColorTile Background="{ThemeResource TextOnAccentFillColorDisabledBrush}" ColorBrushName="TextOnAccentFillColorDisabledBrush" :ColorExplanation="tr('Disabled only (not accessible)')" :ColorName="tr('Text on Accent / Disabled')" Foreground="Black" />
      <ColorTile Grid.Column="2" Background="{ThemeResource TextOnAccentFillColorSelectedTextBrush}" ColorBrushName="TextOnAccentFillColorSelectedTextBrush" :ColorExplanation="tr('For highlighted text in text entry experiences')" :ColorName="tr('Text on Accent / Selected Text')" Foreground="Black" ShowSeparator="False" />
    </Grid>
  </StackPanel>
</template>

<script setup lang="ts">
import ColorPageExample from './ColorPageExample.vue';
import ColorTile from './ColorTile.vue';
import { ColumnDefinition } from 'winuionweb';
import { Grid } from 'winuionweb';
import { StackPanel } from 'winuionweb';
import { TextBlock } from 'winuionweb';
import { useColorPageText } from './colorPageText';
const tr = useColorPageText();
</script>
