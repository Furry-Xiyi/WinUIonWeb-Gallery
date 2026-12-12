<!-- Generated from Microsoft WinUI Gallery XAML. See docs/reference/WinUI-Gallery/Color/LICENSE. -->
<template>
  <StackPanel Spacing="4">
    <ColorPageExample ExampleAlignment="Stretch" :Title="tr('System')" Background="{ThemeResource SolidBackgroundFillColorQuarternaryBrush}" :Description="tr('Used for accent fills on controls.')">
      <InfoBar :Title="tr('Title')" IsClosable="False" IsOpen="True" :Message="tr('This is body text. Windows 11 is faster and more intuitive.')" Severity="Error" />
    </ColorPageExample>
    <Grid class="gallery-color-cards" Background="{ThemeResource GalleryBackgroundBrush}" BorderBrush="{ThemeResource GalleryBorderBrush}" BorderThickness="1" CornerRadius="{StaticResource OverlayCornerRadius}">
      <Grid.ColumnDefinitions>
        <ColumnDefinition Width="*" />
        <ColumnDefinition Width="*" />
        <ColumnDefinition Width="*" />
      </Grid.ColumnDefinitions>
      <ColorTile Background="{ThemeResource SystemFillColorSuccessBrush}" ColorBrushName="SystemFillColorSuccessBrush" :ColorExplanation="tr('Badge')" :ColorName="tr('System / Success')" Foreground="{ThemeResource TextFillColorInverseBrush}" ShowSeparator="False" />
      <ColorTile Grid.Column="1" Background="{ThemeResource SystemFillColorCautionBrush}" ColorBrushName="SystemFillColorCautionBrush" :ColorExplanation="tr('Badge')" :ColorName="tr('System / Caution')" Foreground="{ThemeResource TextFillColorInverseBrush}" ShowSeparator="False" />
      <ColorTile Grid.Column="2" Background="{ThemeResource SystemFillColorCriticalBrush}" ColorBrushName="SystemFillColorCriticalBrush" :ColorExplanation="tr('Badge')" :ColorName="tr('System / Critical')" Foreground="{ThemeResource TextFillColorInverseBrush}" ShowSeparator="False" />
    </Grid>
    <Grid class="gallery-color-cards" Background="{ThemeResource GalleryBackgroundBrush}" BorderBrush="{ThemeResource GalleryBorderBrush}" BorderThickness="1" CornerRadius="{StaticResource OverlayCornerRadius}">
      <Grid.ColumnDefinitions>
        <ColumnDefinition Width="*" />
        <ColumnDefinition Width="*" />
        <ColumnDefinition Width="*" />
      </Grid.ColumnDefinitions>
      <ColorTile Grid.Column="0" Background="{ThemeResource SystemFillColorSuccessBackgroundBrush}" ColorBrushName="SystemFillColorSuccessBackgroundBrush" :ColorExplanation="tr('Infobar Background')" :ColorName="tr('System / Success Background')" ShowSeparator="False" />
      <ColorTile Grid.Column="1" Background="{ThemeResource SystemFillColorCautionBackgroundBrush}" ColorBrushName="SystemFillColorCautionBackgroundBrush" :ColorExplanation="tr('Infobar Background')" :ColorName="tr('System / Caution Background')" ShowSeparator="False" />
      <ColorTile Grid.Column="2" Background="{ThemeResource SystemFillColorCriticalBackgroundBrush}" ColorBrushName="SystemFillColorCriticalBackgroundBrush" :ColorExplanation="tr('Infobar Background')" :ColorName="tr('System / Critical Background')" ShowSeparator="False" />
    </Grid>
    <Grid class="gallery-color-cards" Background="{ThemeResource GalleryBackgroundBrush}" BorderBrush="{ThemeResource GalleryBorderBrush}" BorderThickness="1" CornerRadius="{StaticResource OverlayCornerRadius}">
      <Grid.ColumnDefinitions>
        <ColumnDefinition Width="*" />
        <ColumnDefinition Width="*" />
        <ColumnDefinition Width="*" />
      </Grid.ColumnDefinitions>
      <ColorTile Background="{ThemeResource SystemFillColorAttentionBrush}" ColorBrushName="SystemFillColorAttentionBrush" :ColorExplanation="tr('Badge')" :ColorName="tr('System / Attention')" Foreground="{ThemeResource TextFillColorInverseBrush}" ShowSeparator="False" />
      <ColorTile Grid.Column="1" Background="{ThemeResource SystemFillColorNeutralBrush}" ColorBrushName="SystemFillColorNeutralBrush" :ColorExplanation="tr('Badge')" :ColorName="tr('System / Neutral')" Foreground="{ThemeResource TextFillColorInverseBrush}" />
      <ColorTile Grid.Column="2" Background="{ThemeResource SystemFillColorSolidNeutralBrush}" ColorBrushName="SystemFillColorSolidNeutralBrush" :ColorExplanation="tr('Neutral badges over content')" :ColorName="tr('System / Solid Neutral')" Foreground="{ThemeResource TextFillColorInverseBrush}" ShowSeparator="False" />
    </Grid>
    <Grid class="gallery-color-cards" Background="{ThemeResource GalleryBackgroundBrush}" BorderBrush="{ThemeResource GalleryBorderBrush}" BorderThickness="1" CornerRadius="{StaticResource OverlayCornerRadius}">
      <Grid.ColumnDefinitions>
        <ColumnDefinition Width="*" />
        <ColumnDefinition Width="*" />
        <ColumnDefinition Width="*" />
      </Grid.ColumnDefinitions>
      <ColorTile Background="{ThemeResource SystemFillColorAttentionBackgroundBrush}" ColorBrushName="SystemFillColorAttentionBackgroundBrush" :ColorExplanation="tr('Infobar Background')" :ColorName="tr('System / Attention Background')" />
      <ColorTile Grid.Column="1" Background="{ThemeResource SystemFillColorNeutralBackgroundBrush}" ColorBrushName="SystemFillColorNeutralBackgroundBrush" :ColorExplanation="tr('Infobar Background')" :ColorName="tr('System / Neutral Background')" />
      <ColorTile Grid.Column="2" Background="{ThemeResource SystemFillColorSolidNeutralBackgroundBrush}" ColorBrushName="SystemFillColorSolidNeutralBackgroundBrush" :ColorExplanation="tr('Neutral badges over content')" :ColorName="tr('System / Solid Neutral Background')" ShowSeparator="False" />
    </Grid>
    <Grid class="gallery-color-cards" Background="{ThemeResource GalleryBackgroundBrush}" BorderBrush="{ThemeResource GalleryBorderBrush}" BorderThickness="1" CornerRadius="{StaticResource OverlayCornerRadius}">
      <Grid.ColumnDefinitions>
        <ColumnDefinition Width="*" />
      </Grid.ColumnDefinitions>
      <ColorTile Grid.Column="2" Background="{ThemeResource SystemFillColorSolidAttentionBackgroundBrush}" ColorBrushName="SystemFillColorSolidAttentionBackgroundBrush" :ColorName="tr('System / Solid Attention Background')" ShowSeparator="False" />
    </Grid>
  </StackPanel>
</template>

<script setup lang="ts">
import ColorPageExample from './ColorPageExample.vue';
import ColorTile from './ColorTile.vue';
import { ColumnDefinition } from 'winuionweb';
import { Grid } from 'winuionweb';
import { InfoBar } from 'winuionweb';
import { StackPanel } from 'winuionweb';
import { useColorPageText } from './colorPageText';
const tr = useColorPageText();
</script>
