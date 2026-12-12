<!-- Generated from Microsoft WinUI Gallery XAML. See docs/reference/WinUI-Gallery/Color/LICENSE. -->
<template>
  <StackPanel Margin="0,12,0,0" Spacing="4">
    <TextBlock :Text="tr('Below are the default high contrast themes shown. The brush names are the same, and the OS will choose the right colors based on the selected theme.')" TextWrapping="Wrap" />
    <TextBlock Margin="0,12,0,0" Style="{StaticResource SubtitleTextBlockStyle}" :Text="tr('Aquatic')" />
    <Grid class="gallery-color-cards" Background="{ThemeResource GalleryBackgroundBrush}" BorderBrush="{ThemeResource GalleryBorderBrush}" BorderThickness="1" CornerRadius="{StaticResource OverlayCornerRadius}">
      <Grid.ColumnDefinitions>
        <ColumnDefinition Width="*" />
        <ColumnDefinition Width="*" />
        <ColumnDefinition Width="*" />
        <ColumnDefinition Width="*" />
      </Grid.ColumnDefinitions>
      <Grid.RowDefinitions>
        <RowDefinition />
        <RowDefinition />
      </Grid.RowDefinitions>
      <ColorTile Background="#FFFFFF" ColorBrushName="SystemColorWindowTextColor" :ColorExplanation="tr('Foreground / Text color for Headings, body copy, lists, placeholder text, app and window borders, any UI that can\x27t be interacted with')" :ColorName="tr('Window Text Color')" Foreground="#202020" ShowSeparator="False" />
      <ColorTile Grid.Row="1" Background="#202020" ColorBrushName="SystemColorWindowColor" :ColorExplanation="tr('Background of pages, panes, popups, and windows')" :ColorName="tr('Window Color')" Foreground="#FFFFFF" ShowSeparator="False" />
      <ColorTile Grid.Column="1" Background="#263B50" ColorBrushName="SystemColorHighlightTextColor" :ColorExplanation="tr('Foreground color for text or UI that is selected, interacted with (hover, pressed), or in progress')" :ColorName="tr('Highlight Text Color')" Foreground="#8EE3F0" ShowSeparator="False" />
      <ColorTile Grid.Row="1" Grid.Column="1" Background="#8EE3F0" ColorBrushName="SystemColorHighlightColor" :ColorExplanation="tr('Background or accent color for UI that is selected, interacted with (hover, pressed), or in progress')" :ColorName="tr('Highlight Color')" Foreground="#263B50" ShowSeparator="False" />
      <ColorTile Grid.Column="2" Background="#FFFFFF" ColorBrushName="SystemColorButtonTextColor" :ColorExplanation="tr('Foreground color for buttons and any UI that can be interacted with')" :ColorName="tr('Button Text Color')" Foreground="#202020" ShowSeparator="False" />
      <ColorTile Grid.Row="1" Grid.Column="2" Background="#202020" ColorBrushName="SystemColorButtonFaceColor" :ColorExplanation="tr('Background color for buttons and any UI that can be interacted with')" :ColorName="tr('Button Face Color')" Foreground="#FFFFFF" ShowSeparator="False" />
      <ColorTile Grid.Column="3" Background="#75E9FC" ColorBrushName="SystemColorHotlightColor" :ColorExplanation="tr('Foreground / Text color for hyperlink text')" :ColorName="tr('Hotlight Color')" Foreground="#202020" ShowSeparator="False" />
      <ColorTile Grid.Row="1" Grid.Column="3" Background="#A6A6A6" ColorBrushName="SystemColorGrayTextColor" :ColorExplanation="tr('Foreground / Text color for Inactive (disabled) UI')" :ColorName="tr('Gray Text Color / Disabled')" Foreground="#FFFFFF" ShowSeparator="False" />
    </Grid>
    <TextBlock Margin="0,24,0,0" Style="{StaticResource SubtitleTextBlockStyle}" :Text="tr('Desert')" />
    <Grid class="gallery-color-cards" Background="{ThemeResource GalleryBackgroundBrush}" BorderBrush="{ThemeResource GalleryBorderBrush}" BorderThickness="1" CornerRadius="{StaticResource OverlayCornerRadius}">
      <Grid.ColumnDefinitions>
        <ColumnDefinition Width="*" />
        <ColumnDefinition Width="*" />
        <ColumnDefinition Width="*" />
        <ColumnDefinition Width="*" />
      </Grid.ColumnDefinitions>
      <Grid.RowDefinitions>
        <RowDefinition />
        <RowDefinition />
      </Grid.RowDefinitions>
      <ColorTile Background="#3D3D3D" ColorBrushName="SystemColorWindowTextColor" :ColorExplanation="tr('Foreground / Text color for Headings, body copy, lists, placeholder text, app and window borders, any UI that can\x27t be interacted with')" :ColorName="tr('Window Text Color')" Foreground="#FFFAEF" ShowSeparator="False" />
      <ColorTile Grid.Row="1" Background="#FFFAEF" ColorBrushName="SystemColorWindowColor" :ColorExplanation="tr('Background of pages, panes, popups, and windows')" :ColorName="tr('Window Color')" Foreground="#3D3D3D" ShowSeparator="False" />
      <ColorTile Grid.Column="1" Background="#FFF5E3" ColorBrushName="SystemColorHighlightTextColor" :ColorExplanation="tr('Foreground color for text or UI that is selected, interacted with (hover, pressed), or in progress')" :ColorName="tr('Highlight Text Color')" Foreground="#903909" ShowSeparator="False" />
      <ColorTile Grid.Row="1" Grid.Column="1" Background="#903909" ColorBrushName="SystemColorHighlightColor" :ColorExplanation="tr('Background or accent color for UI that is selected, interacted with (hover, pressed), or in progress')" :ColorName="tr('Highlight Color')" Foreground="#FFF5E3" ShowSeparator="False" />
      <ColorTile Grid.Column="2" Background="#202020" ColorBrushName="SystemColorButtonTextColor" :ColorExplanation="tr('Foreground color for buttons and any UI that can be interacted with')" :ColorName="tr('Button Text Color')" Foreground="#FFFAEF" ShowSeparator="False" />
      <ColorTile Grid.Row="1" Grid.Column="2" Background="#FFFAEF" ColorBrushName="SystemColorButtonFaceColor" :ColorExplanation="tr('Background color for buttons and any UI that can be interacted with')" :ColorName="tr('Button Face Color')" Foreground="#202020" ShowSeparator="False" />
      <ColorTile Grid.Column="3" Background="#1C5E75" ColorBrushName="SystemColorHotlightColor" :ColorExplanation="tr('Foreground / Text color for hyperlink text')" :ColorName="tr('Hotlight Color')" Foreground="#FFFAEF" ShowSeparator="False" />
      <ColorTile Grid.Row="1" Grid.Column="3" Background="#676767" ColorBrushName="SystemColorGrayTextColor" :ColorExplanation="tr('Foreground / Text color for Inactive (disabled) UI')" :ColorName="tr('Gray Text Color / Disabled')" Foreground="#FFFAEF" ShowSeparator="False" />
    </Grid>
    <TextBlock Margin="0,24,0,0" Style="{StaticResource SubtitleTextBlockStyle}" :Text="tr('Dusk')" />
    <Grid class="gallery-color-cards" Background="{ThemeResource GalleryBackgroundBrush}" BorderBrush="{ThemeResource GalleryBorderBrush}" BorderThickness="1" CornerRadius="{StaticResource OverlayCornerRadius}">
      <Grid.ColumnDefinitions>
        <ColumnDefinition Width="*" />
        <ColumnDefinition Width="*" />
        <ColumnDefinition Width="*" />
        <ColumnDefinition Width="*" />
      </Grid.ColumnDefinitions>
      <Grid.RowDefinitions>
        <RowDefinition />
        <RowDefinition />
      </Grid.RowDefinitions>
      <ColorTile Background="#FFFFFF" ColorBrushName="SystemColorWindowTextColor" :ColorExplanation="tr('Foreground / Text color for Headings, body copy, lists, placeholder text, app and window borders, any UI that can\x27t be interacted with')" :ColorName="tr('Window Text Color')" Foreground="#2D3236" ShowSeparator="False" />
      <ColorTile Grid.Row="1" Background="#2D3236" ColorBrushName="SystemColorWindowColor" :ColorExplanation="tr('Background of pages, panes, popups, and windows')" :ColorName="tr('Window Color')" Foreground="#FFFFFF" ShowSeparator="False" />
      <ColorTile Grid.Column="1" Background="#212D3B" ColorBrushName="SystemColorHighlightTextColor" :ColorExplanation="tr('Foreground color for text or UI that is selected, interacted with (hover, pressed), or in progress')" :ColorName="tr('Highlight Text Color')" Foreground="#ABCFF2" ShowSeparator="False" />
      <ColorTile Grid.Row="1" Grid.Column="1" Background="#ABCFF2" ColorBrushName="SystemColorHighlightColor" :ColorExplanation="tr('Background or accent color for UI that is selected, interacted with (hover, pressed), or in progress')" :ColorName="tr('Highlight Color')" Foreground="#212D3B" ShowSeparator="False" />
      <ColorTile Grid.Column="2" Background="#B6F6F0" ColorBrushName="SystemColorButtonTextColor" :ColorExplanation="tr('Foreground color for buttons and any UI that can be interacted with')" :ColorName="tr('Button Text Color')" Foreground="#2D3236" ShowSeparator="False" />
      <ColorTile Grid.Row="1" Grid.Column="2" Background="#2D3236" ColorBrushName="SystemColorButtonFaceColor" :ColorExplanation="tr('Background color for buttons and any UI that can be interacted with')" :ColorName="tr('Button Face Color')" Foreground="#B6F6F0" ShowSeparator="False" />
      <ColorTile Grid.Column="3" Background="#70EBDE" ColorBrushName="SystemColorHotlightColor" :ColorExplanation="tr('Foreground / Text color for hyperlink text')" :ColorName="tr('Hotlight Color')" Foreground="#202020" ShowSeparator="False" />
      <ColorTile Grid.Row="1" Grid.Column="3" Background="#A6A6A6" ColorBrushName="SystemColorGrayTextColor" :ColorExplanation="tr('Foreground / Text color for Inactive (disabled) UI')" :ColorName="tr('Gray Text Color / Disabled')" Foreground="#FFFFFF" ShowSeparator="False" />
    </Grid>
    <TextBlock Margin="0,24,0,0" Style="{StaticResource SubtitleTextBlockStyle}" :Text="tr('Night Sky')" />
    <Grid class="gallery-color-cards" Background="{ThemeResource GalleryBackgroundBrush}" BorderBrush="{ThemeResource GalleryBorderBrush}" BorderThickness="1" CornerRadius="{StaticResource OverlayCornerRadius}">
      <Grid.ColumnDefinitions>
        <ColumnDefinition Width="*" />
        <ColumnDefinition Width="*" />
        <ColumnDefinition Width="*" />
        <ColumnDefinition Width="*" />
      </Grid.ColumnDefinitions>
      <Grid.RowDefinitions>
        <RowDefinition />
        <RowDefinition />
      </Grid.RowDefinitions>
      <ColorTile Background="#FFFFFF" ColorBrushName="SystemColorWindowTextColor" :ColorExplanation="tr('Foreground / Text color for Headings, body copy, lists, placeholder text, app and window borders, any UI that can\x27t be interacted with')" :ColorName="tr('Window Text Color')" Foreground="#000000" ShowSeparator="False" />
      <ColorTile Grid.Row="1" Background="#000000" ColorBrushName="SystemColorWindowColor" :ColorExplanation="tr('Background of pages, panes, popups, and windows')" :ColorName="tr('Window Color')" Foreground="#FFFFFF" ShowSeparator="False" />
      <ColorTile Grid.Column="1" Background="#2B2B2B" ColorBrushName="SystemColorHighlightTextColor" :ColorExplanation="tr('Foreground color for text or UI that is selected, interacted with (hover, pressed), or in progress')" :ColorName="tr('Highlight Text Color')" Foreground="#D6B4FD" ShowSeparator="False" />
      <ColorTile Grid.Row="1" Grid.Column="1" Background="#D6B4FD" ColorBrushName="SystemColorHighlightColor" :ColorExplanation="tr('Background or accent color for UI that is selected, interacted with (hover, pressed), or in progress')" :ColorName="tr('Highlight Color')" Foreground="#2B2B2B" ShowSeparator="False" />
      <ColorTile Grid.Column="2" Background="#FFEE32" ColorBrushName="SystemColorButtonTextColor" :ColorExplanation="tr('Foreground color for buttons and any UI that can be interacted with')" :ColorName="tr('Button Text Color')" Foreground="#000000" ShowSeparator="False" />
      <ColorTile Grid.Row="1" Grid.Column="2" Background="#000000" ColorBrushName="SystemColorButtonFaceColor" :ColorExplanation="tr('Background color for buttons and any UI that can be interacted with')" :ColorName="tr('Button Face Color')" Foreground="#FFEE32" ShowSeparator="False" />
      <ColorTile Grid.Column="3" Background="#8080FF" ColorBrushName="SystemColorHotlightColor" :ColorExplanation="tr('Foreground / Text color for hyperlink text')" :ColorName="tr('Hotlight Color')" Foreground="#FFFFFF" ShowSeparator="False" />
      <ColorTile Grid.Row="1" Grid.Column="3" Background="#A6A6A6" ColorBrushName="SystemColorGrayTextColor" :ColorExplanation="tr('Foreground / Text color for Inactive (disabled) UI')" :ColorName="tr('Gray Text Color / Disabled')" Foreground="#000000" ShowSeparator="False" />
    </Grid>
  </StackPanel>
</template>

<script setup lang="ts">
import ColorTile from './ColorTile.vue';
import { ColumnDefinition } from 'winuionweb';
import { Grid } from 'winuionweb';
import { RowDefinition } from 'winuionweb';
import { StackPanel } from 'winuionweb';
import { TextBlock } from 'winuionweb';
import { useColorPageText } from './colorPageText';
const tr = useColorPageText();
</script>
