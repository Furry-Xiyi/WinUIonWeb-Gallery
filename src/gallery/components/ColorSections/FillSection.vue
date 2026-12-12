<!-- Generated from Microsoft WinUI Gallery XAML. See docs/reference/WinUI-Gallery/Color/LICENSE. -->
<template>
  <StackPanel Spacing="4">
    <ColorPageExample :Title="tr('Control Fill')" Background="{ThemeResource SolidBackgroundFillColorQuarternaryBrush}" :Description="tr('Fill used for standard controls.')">
      <Button :Content="tr('Text')" />
    </ColorPageExample>
    <Grid class="gallery-color-cards" Background="{ThemeResource GalleryBackgroundBrush}" BorderBrush="{ThemeResource GalleryBorderBrush}" BorderThickness="1" CornerRadius="{StaticResource OverlayCornerRadius}">
      <Grid.ColumnDefinitions>
        <ColumnDefinition Width="*" />
        <ColumnDefinition Width="*" />
        <ColumnDefinition Width="*" />
        <ColumnDefinition Width="*" />
      </Grid.ColumnDefinitions>
      <ColorTile Background="{ThemeResource ControlFillColorDefaultBrush}" ColorBrushName="ControlFillColorDefaultBrush" :ColorExplanation="tr('Rest')" :ColorName="tr('Control / Default')" />
      <ColorTile Grid.Column="1" Background="{ThemeResource ControlFillColorSecondaryBrush}" ColorBrushName="ControlFillColorSecondaryBrush" :ColorExplanation="tr('Hover')" :ColorName="tr('Control / Secondary')" />
      <ColorTile Grid.Column="2" Background="{ThemeResource ControlFillColorTertiaryBrush}" ColorBrushName="ControlFillColorTertiaryBrush" :ColorExplanation="tr('Pressed')" :ColorName="tr('Control / Tertiary')" />
      <ColorTile Grid.Column="3" Background="{ThemeResource ControlFillColorQuarternaryBrush}" ColorBrushName="ControlFillColorQuarternaryBrush" :ColorExplanation="tr('Rest (Pill Button control)')" :ColorName="tr('Control / Quartenary')" ShowSeparator="False" />
    </Grid>
    <Grid class="gallery-color-cards" Background="{ThemeResource GalleryBackgroundBrush}" BorderBrush="{ThemeResource GalleryBorderBrush}" BorderThickness="1" CornerRadius="{StaticResource OverlayCornerRadius}">
      <Grid.ColumnDefinitions>
        <ColumnDefinition Width="*" />
        <ColumnDefinition Width="*" />
        <ColumnDefinition Width="*" />
      </Grid.ColumnDefinitions>
      <ColorTile Grid.Column="0" Background="{ThemeResource ControlFillColorDisabledBrush}" ColorBrushName="ControlFillColorDisabledBrush" :ColorExplanation="tr('Disabled')" :ColorName="tr('Control / Disabled')" />
      <ColorTile Grid.Column="1" Background="{ThemeResource ControlFillColorTransparentBrush}" ColorBrushName="ControlFillColorTransparentBrush" :ColorExplanation="tr('Rest')" :ColorName="tr('Control / Transparent')" />
      <ColorTile Grid.Column="2" Background="{ThemeResource ControlFillColorInputActiveBrush}" ColorBrushName="ControlFillColorInputActiveBrush" :ColorExplanation="tr('Active/focused text input fields')" :ColorName="tr('Control / Input Active')" ShowSeparator="False" />
    </Grid>
    <ColorPageExample :Title="tr('Control Alt Fill')" Background="{ThemeResource SolidBackgroundFillColorQuarternaryBrush}" :Description="tr('Fill used for the \x27off\x27 states of toggle controls.')">
      <ToggleSwitch OffContent="" OnContent="" />
    </ColorPageExample>
    <Grid class="gallery-color-cards" Background="{ThemeResource GalleryBackgroundBrush}" BorderBrush="{ThemeResource GalleryBorderBrush}" BorderThickness="1" CornerRadius="{StaticResource OverlayCornerRadius}">
      <Grid.ColumnDefinitions>
        <ColumnDefinition Width="*" />
        <ColumnDefinition Width="*" />
        <ColumnDefinition Width="*" />
      </Grid.ColumnDefinitions>
      <ColorTile Background="{ThemeResource ControlAltFillColorTransparentBrush}" ColorBrushName="ControlAltFillColorTransparentBrush" :ColorName="tr('Control Alt / Transparent')" />
      <ColorTile Grid.Column="1" Background="{ThemeResource ControlAltFillColorSecondaryBrush}" ColorBrushName="ControlAltFillColorSecondaryBrush" :ColorExplanation="tr('Rest')" :ColorName="tr('Control Alt / Secondary')" />
      <ColorTile Grid.Column="2" Background="{ThemeResource ControlAltFillColorTertiaryBrush}" ColorBrushName="ControlAltFillColorTertiaryBrush" :ColorExplanation="tr('Hover')" :ColorName="tr('Control Alt / Tertiary')" ShowSeparator="False" />
    </Grid>
    <Grid class="gallery-color-cards" Background="{ThemeResource GalleryBackgroundBrush}" BorderBrush="{ThemeResource GalleryBorderBrush}" BorderThickness="1" CornerRadius="{StaticResource OverlayCornerRadius}">
      <Grid.ColumnDefinitions>
        <ColumnDefinition Width="*" />
        <ColumnDefinition Width="*" />
      </Grid.ColumnDefinitions>
      <ColorTile Background="{ThemeResource ControlAltFillColorQuarternaryBrush}" ColorBrushName="ControlAltFillColorQuarternaryBrush" :ColorExplanation="tr('Pressed')" :ColorName="tr('Control Alt / Quarternary')" />
      <ColorTile Grid.Column="1" Background="{ThemeResource ControlAltFillColorDisabledBrush}" ColorBrushName="ControlAltFillColorDisabledBrush" :ColorExplanation="tr('Disabled')" :ColorName="tr('Control Alt / Disabled')" ShowSeparator="False" />
    </Grid>
    <ColorPageExample :Title="tr('Neutral Solid')" Background="{ThemeResource SolidBackgroundFillColorQuarternaryBrush}" :Description="tr('Fills used for Sliders thumb control to cover the track beneath it.')">
      <Slider MinWidth="240" Maximum="100" Value="40" />
    </ColorPageExample>
    <Grid class="gallery-color-cards" Background="{ThemeResource GalleryBackgroundBrush}" BorderBrush="{ThemeResource GalleryBorderBrush}" BorderThickness="1" CornerRadius="{StaticResource OverlayCornerRadius}">
      <Grid.ColumnDefinitions>
        <ColumnDefinition Width="*" />
      </Grid.ColumnDefinitions>
      <ColorTile Background="{ThemeResource ControlSolidFillColorDefaultBrush}" ColorBrushName="ControlSolidFillColorDefaultBrush" :ColorExplanation="tr('Rest')" :ColorName="tr('Control Solid / Default')" ShowSeparator="False" />
    </Grid>
    <ColorPageExample :Title="tr('Neutral Strong')" Background="{ThemeResource SolidBackgroundFillColorQuarternaryBrush}" :Description="tr('Used for controls that must meet contrast ratio requirements of 3:1.')">
      <ScrollBar Width="200" Height="20" IndicatorMode="MouseIndicator" Orientation="Horizontal" Visibility="Visible" />
    </ColorPageExample>
    <Grid class="gallery-color-cards" Background="{ThemeResource GalleryBackgroundBrush}" BorderBrush="{ThemeResource GalleryBorderBrush}" BorderThickness="1" CornerRadius="{StaticResource OverlayCornerRadius}">
      <Grid.ColumnDefinitions>
        <ColumnDefinition Width="*" />
        <ColumnDefinition Width="*" />
      </Grid.ColumnDefinitions>
      <ColorTile Background="{ThemeResource ControlStrongFillColorDefaultBrush}" ColorBrushName="ControlStrongFillColorDefaultBrush" :ColorExplanation="tr('Rest or hover')" :ColorName="tr('Control Strong / Default')" Foreground="{ThemeResource TextFillColorInverseBrush}" ShowSeparator="True" />
      <ColorTile Grid.Column="2" Background="{ThemeResource ControlStrongFillColorDisabledBrush}" ColorBrushName="ControlStrongFillColorDisabledBrush" :ColorExplanation="tr('Disabled only (not accessible)')" :ColorName="tr('Control Strong / Disabled')" Foreground="{ThemeResource TextFillColorPrimary}" ShowSeparator="False" />
    </Grid>
    <ColorPageExample :Title="tr('Subtle Fill')" Background="{ThemeResource SolidBackgroundFillColorQuarternaryBrush}" :Description="tr('Used for list items and fills that are transparent at rest and appear upon interaction.')">
      <StackPanel Orientation="Vertical">
        <Grid Padding="8">
          <TextBlock :Text="tr('Rest')" />
        </Grid>
        <Grid MinWidth="120" Padding="12" Background="{ThemeResource SubtleFillColorSecondaryBrush}" CornerRadius="{StaticResource ControlCornerRadius}">
          <TextBlock :Text="tr('Hover')" />
        </Grid>
      </StackPanel>
    </ColorPageExample>
    <Grid class="gallery-color-cards" Background="{ThemeResource GalleryBackgroundBrush}" BorderBrush="{ThemeResource GalleryBorderBrush}" BorderThickness="1" CornerRadius="{StaticResource OverlayCornerRadius}">
      <Grid.ColumnDefinitions>
        <ColumnDefinition Width="*" />
        <ColumnDefinition Width="*" />
        <ColumnDefinition Width="*" />
        <ColumnDefinition Width="*" />
      </Grid.ColumnDefinitions>
      <ColorTile Background="{ThemeResource SubtleFillColorTransparentBrush}" ColorBrushName="SubtleFillColorTransparentBrush" :ColorExplanation="tr('Rest')" :ColorName="tr('Subtle / Transparent ')" Foreground="{ThemeResource TextFillColorPrimary}" />
      <ColorTile Grid.Column="1" Background="{ThemeResource SubtleFillColorSecondaryBrush}" ColorBrushName="SubtleFillColorSecondaryBrush" :ColorExplanation="tr('Hover')" :ColorName="tr('Subtle / Secondary')" Foreground="{ThemeResource TextFillColorPrimary}" />
      <ColorTile Grid.Column="2" Background="{ThemeResource SubtleFillColorTertiaryBrush}" ColorBrushName="SubtleFillColorTertiaryBrush" :ColorExplanation="tr('Pressed')" :ColorName="tr('Subtle / Tertiary ')" Foreground="{ThemeResource TextFillColorPrimary}" />
      <ColorTile Grid.Column="3" Background="{ThemeResource SubtleFillColorDisabledBrush}" ColorBrushName="SubtleFillColorDisabledBrush" :ColorExplanation="tr('Disabled only (not accessible)')" :ColorName="tr('Subtle / Disabled')" Foreground="{ThemeResource TextFillColorPrimary}" ShowSeparator="False" />
    </Grid>
    <ColorPageExample :Title="tr('Control On Image Fill')" Background="{ThemeResource SolidBackgroundFillColorQuarternaryBrush}" :Description="tr('Used for controls living on top of imagery.')">
      <Grid CornerRadius="{StaticResource ControlCornerRadius}">
        <Image MaxHeight="150" Source="https://raw.githubusercontent.com/microsoft/WinUI-Gallery/07ff476140efb9ed8de5e4778160b34d8bbf358f/WinUIGallery/Assets/SampleMedia/valley.jpg" />
        <Border Width="20" Height="20" Margin="8" HorizontalAlignment="Right" VerticalAlignment="Top" Background="{ThemeResource ControlOnImageFillColorDefaultBrush}" BorderBrush="{ThemeResource ControlStrongStrokeColorDefaultBrush}" BorderThickness="1" CornerRadius="{StaticResource ControlCornerRadius}" />
      </Grid>
    </ColorPageExample>
    <Grid class="gallery-color-cards" Background="{ThemeResource GalleryBackgroundBrush}" BorderBrush="{ThemeResource GalleryBorderBrush}" BorderThickness="1" CornerRadius="{StaticResource OverlayCornerRadius}">
      <Grid.ColumnDefinitions>
        <ColumnDefinition Width="*" />
        <ColumnDefinition Width="*" />
        <ColumnDefinition Width="*" />
        <ColumnDefinition Width="*" />
      </Grid.ColumnDefinitions>
      <ColorTile Background="{ThemeResource ControlOnImageFillColorDefaultBrush}" ColorBrushName="ControlOnImageFillColorDefaultBrush" :ColorExplanation="tr('Rest')" :ColorName="tr('Control On Image Fill Default')" Foreground="{ThemeResource TextFillColorPrimary}" />
      <ColorTile Grid.Column="1" Background="{ThemeResource ControlOnImageFillColorSecondaryBrush}" ColorBrushName="ControlOnImageFillColorSecondaryBrush" :ColorExplanation="tr('Hover')" :ColorName="tr('Control On Image Fill Secondary')" Foreground="{ThemeResource TextFillColorPrimary}" />
      <ColorTile Grid.Column="2" Background="{ThemeResource ControlOnImageFillColorTertiaryBrush}" ColorBrushName="ControlOnImageFillColorTertiaryBrush" :ColorExplanation="tr('Pressed')" :ColorName="tr('Control On Image Fill Tertiary')" Foreground="{ThemeResource TextFillColorPrimary}" />
      <ColorTile Grid.Column="3" Background="{ThemeResource ControlOnImageFillColorDisabledBrush}" ColorBrushName="ControlOnImageFillColorDisabledBrush" :ColorExplanation="tr('Disabled only (not accessible)')" :ColorName="tr('Control On Image Fill Disabled')" Foreground="{ThemeResource TextFillColorPrimary}" ShowSeparator="False" />
    </Grid>
    <ColorPageExample :Title="tr('Accent Fill')" Background="{ThemeResource SolidBackgroundFillColorQuarternaryBrush}" :Description="tr('Used for accent fills on controls.')">
      <StackPanel>
        <Button :Content="tr('Text')" Style="{StaticResource AccentButtonStyle}" />
      </StackPanel>
    </ColorPageExample>
    <Grid class="gallery-color-cards" Background="{ThemeResource GalleryBackgroundBrush}" BorderBrush="{ThemeResource GalleryBorderBrush}" BorderThickness="1" CornerRadius="{StaticResource OverlayCornerRadius}">
      <Grid.ColumnDefinitions>
        <ColumnDefinition Width="*" />
        <ColumnDefinition Width="*" />
        <ColumnDefinition Width="*" />
      </Grid.ColumnDefinitions>
      <ColorTile Background="{ThemeResource AccentFillColorDefaultBrush}" ColorBrushName="AccentFillColorDefaultBrush" :ColorExplanation="tr('Rest')" :ColorName="tr('Accent / Default')" Foreground="{ThemeResource TextOnAccentFillColorDefaultBrush}" ShowSeparator="False" />
      <ColorTile Grid.Column="1" Background="{ThemeResource AccentFillColorSecondaryBrush}" ColorBrushName="AccentFillColorSecondaryBrush" :ColorExplanation="tr('Hover')" :ColorName="tr('Accent / Secondary')" Foreground="{ThemeResource TextOnAccentFillColorDefaultBrush}" ShowSeparator="False" />
      <ColorTile Grid.Column="2" Background="{ThemeResource AccentFillColorTertiaryBrush}" ColorBrushName="AccentFillColorTertiaryBrush" :ColorExplanation="tr('Pressed')" :ColorName="tr('Accent / Tertiary')" Foreground="{ThemeResource TextOnAccentFillColorDefaultBrush}" ShowSeparator="False" />
    </Grid>
    <Grid class="gallery-color-cards" Background="{ThemeResource GalleryBackgroundBrush}" BorderBrush="{ThemeResource GalleryBorderBrush}" BorderThickness="1" CornerRadius="{StaticResource OverlayCornerRadius}">
      <Grid.ColumnDefinitions>
        <ColumnDefinition Width="*" />
        <ColumnDefinition Width="*" />
      </Grid.ColumnDefinitions>
      <ColorTile Background="{ThemeResource AccentFillColorDisabledBrush}" ColorBrushName="AccentFillColorDisabledBrush" :ColorExplanation="tr('Disabled')" :ColorName="tr('Accent / Disabled')" ShowSeparator="False" />
      <ColorTile Grid.Column="1" Background="{ThemeResource AccentFillColorSelectedTextBackgroundBrush}" ColorBrushName="AccentFillColorSelectedTextBackgroundBrush" :ColorExplanation="tr('Highighted/selected text background')" :ColorName="tr('Accent / Selected Text Background')" Foreground="{ThemeResource TextOnAccentFillColorDefaultBrush}" ShowSeparator="False" />
    </Grid>
  </StackPanel>
</template>

<script setup lang="ts">
import { Border } from 'winuionweb';
import { Button } from 'winuionweb';
import ColorPageExample from './ColorPageExample.vue';
import ColorTile from './ColorTile.vue';
import { ColumnDefinition } from 'winuionweb';
import { Grid } from 'winuionweb';
import { Image } from 'winuionweb';
import { ScrollBar } from 'winuionweb';
import { Slider } from 'winuionweb';
import { StackPanel } from 'winuionweb';
import { TextBlock } from 'winuionweb';
import { ToggleSwitch } from 'winuionweb';
import { useColorPageText } from './colorPageText';
const tr = useColorPageText();
</script>
