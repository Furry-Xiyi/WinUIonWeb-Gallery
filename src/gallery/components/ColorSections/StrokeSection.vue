<!-- Generated from Microsoft WinUI Gallery XAML. See docs/reference/WinUI-Gallery/Color/LICENSE. -->
<template>
  <StackPanel Spacing="4">
    <ColorPageExample :Title="tr('Card Stroke')" Background="{ThemeResource SolidBackgroundFillColorQuarternaryBrush}" :Description="tr('Used for card and layer colors.')">
      <Grid Width="60" Height="48" Background="{ThemeResource CardBackgroundFillColorDefaultBrush}" BorderBrush="{ThemeResource CardStrokeColorDefaultBrush}" CornerRadius="{StaticResource ControlCornerRadius}" />
    </ColorPageExample>
    <Grid class="gallery-color-cards" Background="{ThemeResource GalleryBackgroundBrush}" BorderBrush="{ThemeResource GalleryBorderBrush}" BorderThickness="1" CornerRadius="{StaticResource OverlayCornerRadius}">
      <Grid.ColumnDefinitions>
        <ColumnDefinition Width="*" />
        <ColumnDefinition Width="*" />
      </Grid.ColumnDefinitions>
      <ColorTile Background="{ThemeResource CardStrokeColorDefaultBrush}" ColorBrushName="CardStrokeColorDefaultBrush" :ColorExplanation="tr('Card layer and strokes')" :ColorName="tr('Card Stroke / Default')" />
      <ColorTile Grid.Column="1" Background="{ThemeResource CardStrokeColorDefaultSolidBrush}" ColorBrushName="CardStrokeColorDefaultSolidBrush" :ColorExplanation="tr('Solid equivalent of Card Stroke / Default. Used in command bar for expanded states')" :ColorName="tr('Card Stroke / Default Solid')" ShowSeparator="False" />
    </Grid>
    <ColorPageExample :Title="tr('Control Elevation (gradient strokes)')" Background="{ThemeResource SolidBackgroundFillColorQuarternaryBrush}" :Description="tr('Used for standard control strokes and stroke states.')">
      <Button :Content="tr('Text')" />
    </ColorPageExample>
    <Grid class="gallery-color-cards" Background="{ThemeResource GalleryBackgroundBrush}" BorderBrush="{ThemeResource GalleryBorderBrush}" BorderThickness="1" CornerRadius="{StaticResource OverlayCornerRadius}">
      <Grid.ColumnDefinitions>
        <ColumnDefinition Width="*" />
        <ColumnDefinition Width="*" />
        <ColumnDefinition Width="*" />
      </Grid.ColumnDefinitions>
      <ColorTile Background="{ThemeResource ControlElevationBorderBrush}" ColorBrushName="ControlElevationBorderBrush" :ColorExplanation="tr('Rest')" :ColorName="tr('Control / Border')" />
      <ColorTile Grid.Column="1" Background="{ThemeResource CircleElevationBorderBrush}" ColorBrushName="CircleElevationBorderBrush" :ColorExplanation="tr('Rest')" :ColorName="tr('Circle / Border')" />
      <ColorTile Grid.Column="2" Background="{ThemeResource TextControlElevationBorderBrush}" ColorBrushName="TextControlElevationBorderBrush" :ColorExplanation="tr('Rest')" :ColorName="tr('Text Control / Border')" ShowSeparator="False" />
    </Grid>
    <Grid class="gallery-color-cards" Background="{ThemeResource GalleryBackgroundBrush}" BorderBrush="{ThemeResource GalleryBorderBrush}" BorderThickness="1" CornerRadius="{StaticResource OverlayCornerRadius}">
      <Grid.ColumnDefinitions>
        <ColumnDefinition Width="*" />
        <ColumnDefinition Width="*" />
      </Grid.ColumnDefinitions>
      <ColorTile Grid.Column="0" Background="{ThemeResource TextControlElevationBorderFocusedBrush}" ColorBrushName="TextControlElevationBorderFocusedBrush" :ColorExplanation="tr('Active text fields')" :ColorName="tr('Text Control / Border Focused')" />
      <ColorTile Grid.Column="1" Background="{ThemeResource AccentControlElevationBorderBrush}" ColorBrushName="AccentControlElevationBorderBrush" :ColorExplanation="tr('Rest')" :ColorName="tr('Accent Control / Border')" ShowSeparator="False" />
    </Grid>
    <ColorPageExample :Title="tr('Control Stroke')" Background="{ThemeResource SolidBackgroundFillColorQuarternaryBrush}" :Description="tr('Used for gradient stops in elevation borders, and for control states.')">
      <Button :Content="tr('Text')" />
    </ColorPageExample>
    <Grid class="gallery-color-cards" Background="{ThemeResource GalleryBackgroundBrush}" BorderBrush="{ThemeResource GalleryBorderBrush}" BorderThickness="1" CornerRadius="{StaticResource OverlayCornerRadius}">
      <Grid.ColumnDefinitions>
        <ColumnDefinition Width="*" />
        <ColumnDefinition Width="*" />
        <ColumnDefinition Width="*" />
        <ColumnDefinition Width="*" />
      </Grid.ColumnDefinitions>
      <ColorTile Background="{ThemeResource ControlStrokeColorDefaultBrush}" ColorBrushName="ControlStrokeColorDefaultBrush" :ColorExplanation="tr('Used in Control Elevation Brushes. Pressed or Disabled')" :ColorName="tr('Control Stroke / Default')" />
      <ColorTile Grid.Column="1" Background="{ThemeResource ControlStrokeColorSecondaryBrush}" ColorBrushName="ControlStrokeColorSecondaryBrush" :ColorExplanation="tr('Used in Control Elevation Brushes')" :ColorName="tr('Control Stroke / Secondary')" />
      <ColorTile Grid.Column="2" Background="{ThemeResource ControlStrokeColorOnAccentDefaultBrush}" ColorBrushName="ControlStrokeColorOnAccentDefaultBrush" :ColorExplanation="tr('Used in Control Elevation Brushes. Pressed or Disabled')" :ColorName="tr('Control Stroke / On Accent Default')" />
      <ColorTile Grid.Column="3" Background="{ThemeResource ControlStrokeColorOnAccentSecondaryBrush}" ColorBrushName="ControlStrokeColorOnAccentSecondaryBrush" :ColorExplanation="tr('Used in Control Elevation Brushes')" :ColorName="tr('Control Stroke / On Accent Secondary')" ShowSeparator="False" />
    </Grid>
    <Grid class="gallery-color-cards" Background="{ThemeResource GalleryBackgroundBrush}" BorderBrush="{ThemeResource GalleryBorderBrush}" BorderThickness="1" CornerRadius="{StaticResource OverlayCornerRadius}">
      <Grid.ColumnDefinitions>
        <ColumnDefinition Width="*" />
        <ColumnDefinition Width="*" />
        <ColumnDefinition Width="*" />
      </Grid.ColumnDefinitions>
      <ColorTile Grid.Column="0" Background="{ThemeResource ControlStrokeColorOnAccentTertiaryBrush}" ColorBrushName="ControlStrokeColorOnAccentTertiaryBrush" :ColorExplanation="tr('Linework on Accent controls, ie: dividers')" :ColorName="tr('Control Stroke / On Accent Tertiary')" />
      <ColorTile Grid.Column="1" Background="{ThemeResource ControlStrokeColorOnAccentDisabledBrush}" ColorBrushName="ControlStrokeColorOnAccentDisabledBrush" :ColorExplanation="tr('Disabled')" :ColorName="tr('Control Stroke / On Accent Disabled')" />
      <ColorTile Grid.Column="2" Background="{ThemeResource ControlStrokeColorForStrongFillWhenOnImageBrush}" ColorBrushName="ControlStrokeColorForStrongFillWhenOnImageBrush" :ColorExplanation="tr('When used with a \x27strong\x27 fill color, ensures a 3:1 contrast on any background')" :ColorName="tr('Control Stroke / For Strong Fill When On Image')" ShowSeparator="False" />
    </Grid>
    <ColorPageExample :Title="tr('Control Strong Stroke')" Background="{ThemeResource SolidBackgroundFillColorQuarternaryBrush}" :Description="tr('Used for control strokes that must meet contrast ratio requirements of 3:1.')">
      <ToggleSwitch MinWidth="40" MaxWidth="40" OffContent="" OnContent="" />
    </ColorPageExample>
    <Grid class="gallery-color-cards" Background="{ThemeResource GalleryBackgroundBrush}" BorderBrush="{ThemeResource GalleryBorderBrush}" BorderThickness="1" CornerRadius="{StaticResource OverlayCornerRadius}">
      <Grid.ColumnDefinitions>
        <ColumnDefinition Width="*" />
        <ColumnDefinition Width="*" />
      </Grid.ColumnDefinitions>
      <ColorTile Background="{ThemeResource ControlStrongStrokeColorDefaultBrush}" ColorBrushName="ControlStrongStrokeColorDefaultBrush" :ColorExplanation="tr('3:1 control border')" :ColorName="tr('Control Strong Stroke / Default')" Foreground="{ThemeResource TextFillColorInverseBrush}" ShowSeparator="True" />
      <ColorTile Grid.Column="2" Background="{ThemeResource ControlStrongStrokeColorDisabledBrush}" ColorBrushName="ControlStrongStrokeColorDisabledBrush" :ColorExplanation="tr('Disabled')" :ColorName="tr('Control Strong Stroke / Disabled')" ShowSeparator="False" />
    </Grid>
    <ColorPageExample :Title="tr('Surface Stroke')" Background="{ThemeResource SolidBackgroundFillColorQuarternaryBrush}" :Description="tr('Used for strokes on background surfaces, ie: flyouts, windows, dialogs.')">
      <Grid Width="120" Height="40" :Background="galleryAcrylicEnabled ? '{ThemeResource AcrylicBackgroundFillColorBaseBrush}' : '{ThemeResource SolidBackgroundFillColorBaseBrush}'" BorderBrush="{ThemeResource SurfaceStrokeColorDefaultBrush}" BorderThickness="1" CornerRadius="{StaticResource OverlayCornerRadius}" />
    </ColorPageExample>
    <Grid class="gallery-color-cards" Background="{ThemeResource GalleryBackgroundBrush}" BorderBrush="{ThemeResource GalleryBorderBrush}" BorderThickness="1" CornerRadius="{StaticResource OverlayCornerRadius}">
      <Grid.ColumnDefinitions>
        <ColumnDefinition Width="*" />
        <ColumnDefinition Width="*" />
      </Grid.ColumnDefinitions>
      <ColorTile Background="{ThemeResource SurfaceStrokeColorDefaultBrush}" ColorBrushName="SurfaceStrokeColorDefaultBrush" :ColorExplanation="tr('Window and dialog borders, theme inverse')" :ColorName="tr('Surface Stroke / Default')" ShowSeparator="True" />
      <ColorTile Grid.Column="2" Background="{ThemeResource SurfaceStrokeColorFlyoutBrush}" ColorBrushName="SurfaceStrokeColorFlyoutBrush" :ColorExplanation="tr('Control flyouts, always dark')" :ColorName="tr('Surface Stroke / Flyout')" ShowSeparator="False" />
    </Grid>
    <ColorPageExample :Title="tr('Divider Stroke')" Background="{ThemeResource SolidBackgroundFillColorQuarternaryBrush}" :Description="tr('Used for divider and graphic lines.')">
      <Grid Width="120" Height="40" :Background="galleryAcrylicEnabled ? '{ThemeResource AcrylicBackgroundFillColorBaseBrush}' : '{ThemeResource SolidBackgroundFillColorBaseBrush}'" BorderBrush="{ThemeResource SurfaceStrokeColorDefaultBrush}" BorderThickness="1" CornerRadius="{StaticResource OverlayCornerRadius}">
        <Border Width="1" HorizontalAlignment="Center" VerticalAlignment="Stretch" BorderBrush="{ThemeResource DividerStrokeColorDefaultBrush}" BorderThickness="1" />
      </Grid>
    </ColorPageExample>
    <Grid class="gallery-color-cards" Background="{ThemeResource GalleryBackgroundBrush}" BorderBrush="{ThemeResource GalleryBorderBrush}" BorderThickness="1" CornerRadius="{StaticResource OverlayCornerRadius}">
      <Grid.ColumnDefinitions>
        <ColumnDefinition Width="*" />
      </Grid.ColumnDefinitions>
      <ColorTile Background="{ThemeResource DividerStrokeColorDefaultBrush}" ColorBrushName="DividerStrokeColorDefaultBrush" :ColorExplanation="tr('Content dividers')" :ColorName="tr('Divider Stroke / Default')" Foreground="{ThemeResource TextFillColorPrimary}" ShowSeparator="False" />
    </Grid>
    <ColorPageExample :Title="tr('Focus Stroke')" Background="{ThemeResource SolidBackgroundFillColorQuarternaryBrush}" :Description="tr('Used for divider and graphic lines. Theme inverse; dark in light theme and light in dark theme.')">
      <Grid BorderBrush="{ThemeResource FocusStrokeColorOuterBrush}" BorderThickness="2" CornerRadius="10">
        <Grid BorderBrush="{ThemeResource FocusStrokeColorInnerBrush}" BorderThickness="2" CornerRadius="9">
          <Grid Width="120" Height="40" BorderBrush="{ThemeResource SurfaceStrokeColorDefaultBrush}" BorderThickness="1" CornerRadius="{StaticResource OverlayCornerRadius}">
            <TextBlock HorizontalAlignment="Center" VerticalAlignment="Center" :Text="tr('Text')" />
          </Grid>
        </Grid>
      </Grid>
    </ColorPageExample>
    <Grid class="gallery-color-cards" Background="{ThemeResource GalleryBackgroundBrush}" BorderBrush="{ThemeResource GalleryBorderBrush}" BorderThickness="1" CornerRadius="{StaticResource OverlayCornerRadius}">
      <Grid.ColumnDefinitions>
        <ColumnDefinition Width="*" />
        <ColumnDefinition Width="*" />
      </Grid.ColumnDefinitions>
      <ColorTile Background="{ThemeResource FocusStrokeColorOuterBrush}" ColorBrushName="FocusStrokeColorOuterBrush" :ColorExplanation="tr('Outer stroke color')" :ColorName="tr('Focus / Outer')" Foreground="{ThemeResource TextFillColorInverseBrush}" ShowSeparator="True" />
      <ColorTile Grid.Column="1" Background="{ThemeResource FocusStrokeColorInnerBrush}" ColorBrushName="FocusStrokeColorInnerBrush" :ColorExplanation="tr('Inner stroke color')" :ColorName="tr('Focus / Inner')" ShowSeparator="False" />
    </Grid>
  </StackPanel>
</template>

<script setup lang="ts">
import { galleryAcrylicEnabled } from '../../../utils/galleryMaterials'
import { Border } from 'winuionweb';
import { Button } from 'winuionweb';
import ColorPageExample from './ColorPageExample.vue';
import ColorTile from './ColorTile.vue';
import { ColumnDefinition } from 'winuionweb';
import { Grid } from 'winuionweb';
import { StackPanel } from 'winuionweb';
import { TextBlock } from 'winuionweb';
import { ToggleSwitch } from 'winuionweb';
import { useColorPageText } from './colorPageText';
const tr = useColorPageText();
</script>
