<!-- Generated from Microsoft WinUI Gallery XAML. See docs/reference/WinUI-Gallery/Color/LICENSE. -->
<template>
  <StackPanel Spacing="4">
    <ColorPageExample :Title="tr('Card Background')" Background="{ThemeResource SolidBackgroundFillColorQuarternaryBrush}" :Description="tr('Used to create \x27cards\x27 - content blocks that live on page and layer backgrounds.')">
      <Border Width="60" Height="30" Background="{ThemeResource CardBackgroundFillColorDefaultBrush}" BorderBrush="{ThemeResource CardStrokeColorDefaultBrush}" BorderThickness="1" CornerRadius="{StaticResource ControlCornerRadius}" />
    </ColorPageExample>
    <Grid class="gallery-color-cards" Background="{ThemeResource GalleryBackgroundBrush}" BorderBrush="{ThemeResource GalleryBorderBrush}" BorderThickness="1" CornerRadius="{StaticResource OverlayCornerRadius}">
      <Grid.ColumnDefinitions>
        <ColumnDefinition Width="*" />
        <ColumnDefinition Width="*" />
        <ColumnDefinition Width="*" />
      </Grid.ColumnDefinitions>
      <ColorTile Background="{ThemeResource CardBackgroundFillColorDefaultBrush}" ColorBrushName="CardBackgroundFillColorDefaultBrush" :ColorExplanation="tr('Default card color')" :ColorName="tr('Card Background / Default')" />
      <ColorTile Grid.Column="1" Background="{ThemeResource CardBackgroundFillColorSecondaryBrush}" ColorBrushName="CardBackgroundFillColorSecondaryBrush" :ColorExplanation="tr('Alternate card color: slightly darker')" :ColorName="tr('Card Background / Secondary')" />
      <ColorTile Grid.Column="2" Background="{ThemeResource CardBackgroundFillColorTertiaryBrush}" ColorBrushName="CardBackgroundFillColorTertiaryBrush" :ColorExplanation="tr('Default card hover and pressed color')" :ColorName="tr('Card Background / Tertiary')" ShowSeparator="False" />
    </Grid>
    <ColorPageExample :Title="tr('Smoke Background')" Background="{ThemeResource SmokeFillColorDefaultBrush}" :Description="tr('Used over windows and desktop to block them out as inaccessible.')">
      <Grid Width="120" Height="40" Background="{ThemeResource CardBackgroundFillColorDefaultBrush}" BorderBrush="{ThemeResource CardStrokeColorDefaultBrush}" BorderThickness="1" CornerRadius="{StaticResource OverlayCornerRadius}" />
    </ColorPageExample>
    <Grid class="gallery-color-cards" Background="{ThemeResource GalleryBackgroundBrush}" BorderBrush="{ThemeResource GalleryBorderBrush}" BorderThickness="1" CornerRadius="{StaticResource OverlayCornerRadius}">
      <Grid.ColumnDefinitions>
        <ColumnDefinition Width="*" />
      </Grid.ColumnDefinitions>
      <ColorTile Background="{ThemeResource SmokeFillColorDefaultBrush}" ColorBrushName="SmokeFillColorDefaultBrush" :ColorExplanation="tr('Dims the background behind dialogs')" :ColorName="tr('Smoke / Default')" ShowSeparator="False" />
    </Grid>
    <ColorPageExample :Title="tr('Layer')" Background="{ThemeResource SolidBackgroundFillColorQuarternaryBrush}" :Description="tr('Used on background colors of any material to create layering.')">
      <Grid Width="120" Height="40" :Background="galleryAcrylicEnabled ? '{ThemeResource AcrylicBackgroundFillColorBaseBrush}' : '{ThemeResource SolidBackgroundFillColorBaseBrush}'" BorderBrush="{ThemeResource CardStrokeColorDefaultBrush}" BorderThickness="1" CornerRadius="{StaticResource OverlayCornerRadius}">
        <Grid Width="90" HorizontalAlignment="Right" Background="{ThemeResource LayerFillColorDefaultBrush}" BorderBrush="{ThemeResource CardStrokeColorDefaultBrush}" BorderThickness="1,0,0,0" />
      </Grid>
    </ColorPageExample>
    <Grid class="gallery-color-cards" Background="{ThemeResource GalleryBackgroundBrush}" BorderBrush="{ThemeResource GalleryBorderBrush}" BorderThickness="1" CornerRadius="{StaticResource OverlayCornerRadius}">
      <Grid.ColumnDefinitions>
        <ColumnDefinition Width="*" />
        <ColumnDefinition Width="*" />
      </Grid.ColumnDefinitions>
      <ColorTile Background="{ThemeResource LayerFillColorDefaultBrush}" ColorBrushName="LayerFillColorDefaultBrush" :ColorExplanation="tr('Content layer color')" :ColorName="tr('Layer / Default')" />
      <ColorTile Grid.Column="1" Background="{ThemeResource LayerFillColorAltBrush}" ColorBrushName="LayerFillColorAltBrush" :ColorExplanation="tr('Alternate content layer color')" :ColorName="tr('Layer / Alt')" ShowSeparator="False" />
    </Grid>
    <template v-if="galleryAcrylicEnabled">
      <ColorPageExample :Title="tr('Layer on Acrylic')" Background="{ThemeResource SolidBackgroundFillColorQuarternaryBrush}" :Description="tr('Used on background colors of any material to create layering.')">
        <Grid Width="120" Height="40" BorderBrush="{ThemeResource CardStrokeColorDefaultBrush}" BorderThickness="1" CornerRadius="{StaticResource OverlayCornerRadius}">
          <SystemBackdropElement CornerRadius="8">
            <SystemBackdropElement.SystemBackdrop>
              <DesktopAcrylicBackdrop />
            </SystemBackdropElement.SystemBackdrop>
          </SystemBackdropElement>
          <Grid Width="90" HorizontalAlignment="Right" Background="{ThemeResource LayerOnAcrylicFillColorDefaultBrush}" BorderBrush="{ThemeResource CardStrokeColorDefaultBrush}" BorderThickness="1,0,0,0" />
        </Grid>
      </ColorPageExample>
      <Grid class="gallery-color-cards" Background="{ThemeResource GalleryBackgroundBrush}" BorderBrush="{ThemeResource GalleryBorderBrush}" BorderThickness="1" CornerRadius="{StaticResource OverlayCornerRadius}">
        <Grid.ColumnDefinitions>
          <ColumnDefinition Width="*" />
        </Grid.ColumnDefinitions>
        <ColorTile Backdrop="Acrylic" Background="{ThemeResource LayerOnAcrylicFillColorDefaultBrush}" ColorBrushName="LayerOnAcrylicFillColorDefaultBrush" :ColorExplanation="tr('Content layer color on acrylic surfaces')" :ColorName="tr('Layer On Acrylic / Default')" ShowSeparator="False" />
      </Grid>
    </template>
    <ColorPageExample :Title="tr('Layer on Mica Base Alt')" Background="{ThemeResource SolidBackgroundFillColorQuarternaryBrush}" :Description="tr('Used for fills on Tab control.')">
      <Grid>
        <SystemBackdropElement CornerRadius="8">
          <SystemBackdropElement.SystemBackdrop>
            <MicaBackdrop Kind="BaseAlt" />
          </SystemBackdropElement.SystemBackdrop>
        </SystemBackdropElement>
        <TabViewItem Width="150" Height="30" Margin="8" BorderBrush="{ThemeResource ControlStrokeColorSecondaryBrush}" BorderThickness="1" :Header="tr('Text')" />
      </Grid>
    </ColorPageExample>
    <Grid class="gallery-color-cards" Background="{ThemeResource GalleryBackgroundBrush}" BorderBrush="{ThemeResource GalleryBorderBrush}" BorderThickness="1" CornerRadius="{StaticResource OverlayCornerRadius}">
      <Grid.ColumnDefinitions>
        <ColumnDefinition Width="*" />
        <ColumnDefinition Width="*" />
      </Grid.ColumnDefinitions>
      <ColorTile Backdrop="MicaAlt" Background="{ThemeResource LayerOnMicaBaseAltFillColorDefaultBrush}" ColorBrushName="LayerOnMicaBaseAltFillColorDefaultBrush" :ColorExplanation="tr('Active Tab Rest, Content layer')" :ColorName="tr('Layer On Mica Base Alt / Default')" Foreground="{ThemeResource TextFillColorPrimary}" />
      <ColorTile Grid.Column="1" Backdrop="MicaAlt" Background="{ThemeResource LayerOnMicaBaseAltFillColorTertiaryBrush}" ColorBrushName="LayerOnMicaBaseAltFillColorTertiaryBrush" :ColorExplanation="tr('Active Tab Drag')" :ColorName="tr('Layer On Mica Base Alt / Tertiary')" Foreground="{ThemeResource TextFillColorPrimary}" ShowSeparator="False" />
    </Grid>
    <Grid class="gallery-color-cards" Background="{ThemeResource GalleryBackgroundBrush}" BorderBrush="{ThemeResource GalleryBorderBrush}" BorderThickness="1" CornerRadius="{StaticResource OverlayCornerRadius}">
      <Grid.ColumnDefinitions>
        <ColumnDefinition Width="*" />
        <ColumnDefinition Width="*" />
      </Grid.ColumnDefinitions>
      <ColorTile Backdrop="MicaAlt" Background="{ThemeResource LayerOnMicaBaseAltFillColorTransparentBrush}" ColorBrushName="LayerOnMicaBaseAltFillColorTransparentBrush" :ColorExplanation="tr('Inactive Tab Rest')" :ColorName="tr('Layer On Mica Base Alt / Transparent')" Foreground="{ThemeResource TextFillColorPrimary}" ShowSeparator="True" />
      <ColorTile Grid.Column="1" Backdrop="MicaAlt" Background="{ThemeResource LayerOnMicaBaseAltFillColorSecondaryBrush}" ColorBrushName="LayerOnMicaBaseAltFillColorSecondaryBrush" :ColorExplanation="tr('Inactive Tab Hover')" :ColorName="tr('Layer On Mica Base Alt / Secondary')" Foreground="{ThemeResource TextFillColorPrimary}" ShowSeparator="False" />
    </Grid>
    <ColorPageExample :Title="tr('Solid Background')" Background="{ThemeResource SolidBackgroundFillColorQuarternaryBrush}" :Description="tr('Solid background colors to place layers, cards or controls on.')">
      <Border Width="120" Height="40" Background="{ThemeResource GalleryBackgroundBrush}" BorderBrush="{ThemeResource CardStrokeColorDefaultBrush}" BorderThickness="1" CornerRadius="{StaticResource ControlCornerRadius}" />
    </ColorPageExample>
    <Grid class="gallery-color-cards" Background="{ThemeResource GalleryBackgroundBrush}" BorderBrush="{ThemeResource GalleryBorderBrush}" BorderThickness="1" CornerRadius="{StaticResource OverlayCornerRadius}">
      <Grid.ColumnDefinitions>
        <ColumnDefinition Width="*" />
        <ColumnDefinition Width="*" />
        <ColumnDefinition Width="*" />
        <ColumnDefinition Width="*" />
      </Grid.ColumnDefinitions>
      <ColorTile Background="{ThemeResource SolidBackgroundFillColorBaseBrush}" ColorBrushName="SolidBackgroundFillColorBaseBrush" :ColorExplanation="tr('Used for the bottom most layer of an experience')" :ColorName="tr('Solid Background / Base')" Foreground="{ThemeResource TextFillColorPrimary}" />
      <ColorTile Grid.Column="1" Background="{ThemeResource SolidBackgroundFillColorBaseAltBrush}" ColorBrushName="SolidBackgroundFillColorBaseAltBrush" :ColorExplanation="tr('Used for the bottom most layer of an experience')" :ColorName="tr('Solid Background / Base Alt')" Foreground="{ThemeResource TextFillColorPrimary}" />
      <ColorTile Grid.Column="2" Background="{ThemeResource SolidBackgroundFillColorSecondaryBrush}" ColorBrushName="SolidBackgroundFillColorSecondaryBrush" :ColorExplanation="tr('Alternate base color for those who need a darker background color')" :ColorName="tr('Solid Background / Secondary')" Foreground="{ThemeResource TextFillColorPrimary}" />
      <ColorTile Grid.Column="3" Background="{ThemeResource SolidBackgroundFillColorTertiaryBrush}" ColorBrushName="SolidBackgroundFillColorTertiaryBrush" :ColorExplanation="tr('Content layer color')" :ColorName="tr('Solid Background / Tertiary')" Foreground="{ThemeResource TextFillColorPrimary}" ShowSeparator="False" />
    </Grid>
    <Grid class="gallery-color-cards" Background="{ThemeResource GalleryBackgroundBrush}" BorderBrush="{ThemeResource GalleryBorderBrush}" BorderThickness="1" CornerRadius="{StaticResource OverlayCornerRadius}">
      <Grid.ColumnDefinitions>
        <ColumnDefinition Width="*" />
        <ColumnDefinition Width="*" />
        <ColumnDefinition Width="*" />
      </Grid.ColumnDefinitions>
      <ColorTile Background="{ThemeResource SolidBackgroundFillColorQuarternaryBrush}" ColorBrushName="SolidBackgroundFillColorQuarternaryBrush" :ColorExplanation="tr('Alt content layer color')" :ColorName="tr('Solid Background / Quarternary')" Foreground="{ThemeResource TextFillColorPrimary}" />
      <ColorTile Grid.Column="1" Background="{ThemeResource SolidBackgroundFillColorQuinaryBrush}" ColorBrushName="SolidBackgroundFillColorQuinaryBrush" :ColorExplanation="tr('Used for solid default card colors')" :ColorName="tr('Solid Background / Quinary')" Foreground="{ThemeResource TextFillColorPrimary}" />
      <ColorTile Grid.Column="2" Background="{ThemeResource SolidBackgroundFillColorSenaryBrush}" ColorBrushName="SolidBackgroundFillColorSenaryBrush" :ColorExplanation="tr('Used for solid default card colors')" :ColorName="tr('Solid Background / Senary')" Foreground="{ThemeResource TextFillColorPrimary}" ShowSeparator="False" />
    </Grid>
    <ColorPageExample :Title="tr('Mica Background')" Background="{ThemeResource SolidBackgroundFillColorQuarternaryBrush}" :Description="tr('Mica background colors to place layers, cards, or controls on.')">
      <Grid Width="120" Height="40" BorderBrush="{ThemeResource CardStrokeColorDefaultBrush}" BorderThickness="1" CornerRadius="{StaticResource OverlayCornerRadius}">
        <SystemBackdropElement CornerRadius="8">
          <SystemBackdropElement.SystemBackdrop>
            <MicaBackdrop Kind="Base" />
          </SystemBackdropElement.SystemBackdrop>
        </SystemBackdropElement>
      </Grid>
    </ColorPageExample>
    <Grid class="gallery-color-cards" Background="{ThemeResource GalleryBackgroundBrush}" BorderBrush="{ThemeResource GalleryBorderBrush}" BorderThickness="1" CornerRadius="{StaticResource OverlayCornerRadius}">
      <Grid.ColumnDefinitions>
        <ColumnDefinition Width="*" />
        <ColumnDefinition Width="*" />
      </Grid.ColumnDefinitions>
      <ColorTile Backdrop="Mica" :ColorExplanation="tr('Used for the bottom most layer of an experience')" :ColorName="tr('Mica Background / Base')">
        <template #comment>
          <TextBlock Style="{StaticResource CaptionTextBlockStyle}" TextWrapping="Wrap">{{ tr('See') }} <Hyperlink NavigateUri="#/systembackdrops">SystemBackdrop</Hyperlink> {{ tr('and') }} <Hyperlink NavigateUri="#/systembackdropelement">SystemBackdropElement</Hyperlink> </TextBlock>
        </template>
      </ColorTile>
      <ColorTile Grid.Column="1" Backdrop="MicaAlt" :ColorExplanation="tr('Default tab band background color')" :ColorName="tr('Mica Background / Base Alt')" ShowSeparator="False">
        <template #comment>
          <TextBlock Style="{StaticResource CaptionTextBlockStyle}" TextWrapping="Wrap">{{ tr('See') }} <Hyperlink NavigateUri="#/systembackdrops">SystemBackdrop</Hyperlink> {{ tr('and') }} <Hyperlink NavigateUri="#/systembackdropelement">SystemBackdropElement</Hyperlink> </TextBlock>
        </template>
      </ColorTile>
    </Grid>
    <template v-if="galleryAcrylicEnabled">
      <ColorPageExample :Title="tr('Acrylic Background')" Background="{ThemeResource SolidBackgroundFillColorQuarternaryBrush}" :Description="tr('Acrylic background colors to place layers, cards, or controls on.')">
        <Grid Width="120" Height="40" Background="{ThemeResource AcrylicBackgroundFillColorBaseBrush}" BorderBrush="{ThemeResource CardStrokeColorDefaultBrush}" BorderThickness="1" CornerRadius="{StaticResource OverlayCornerRadius}" />
      </ColorPageExample>
      <Grid class="gallery-color-cards" Background="{ThemeResource GalleryBackgroundBrush}" BorderBrush="{ThemeResource GalleryBorderBrush}" BorderThickness="1" CornerRadius="{StaticResource OverlayCornerRadius}">
        <Grid.ColumnDefinitions>
          <ColumnDefinition Width="*" />
          <ColumnDefinition Width="*" />
        </Grid.ColumnDefinitions>
        <ColorTile Background="{ThemeResource AcrylicBackgroundFillColorBaseBrush}" ColorBrushName="AcrylicBackgroundFillColorBaseBrush" :ColorExplanation="tr('Used for the bottom most layer of an acrylic surface only when the surface will use layers')" :ColorName="tr('Acrylic Background / Base')" ShowSeparator="True" />
        <ColorTile Grid.Column="1" Background="{ThemeResource AcrylicBackgroundFillColorDefaultBrush}" ColorBrushName="AcrylicBackgroundFillColorDefaultBrush" :ColorExplanation="tr('Default acrylic recipe used for control flyouts and surfaces that live with in the context of an app')" :ColorName="tr('Acrylic Background / Default')" ShowSeparator="False" />
      </Grid>
    </template>
    <template v-if="galleryAcrylicEnabled">
      <ColorPageExample :Title="tr('Accent Acrylic Background')" Background="{ThemeResource SolidBackgroundFillColorQuarternaryBrush}" :Description="tr('Acrylic background colors to place layers, cards, or controls on.')">
        <Grid Width="120" Height="40" Background="{ThemeResource AccentAcrylicBackgroundFillColorBaseBrush}" BorderBrush="{ThemeResource CardStrokeColorDefaultBrush}" BorderThickness="1" CornerRadius="{StaticResource OverlayCornerRadius}" />
      </ColorPageExample>
      <Grid class="gallery-color-cards" Background="{ThemeResource GalleryBackgroundBrush}" BorderBrush="{ThemeResource GalleryBorderBrush}" BorderThickness="1" CornerRadius="{StaticResource OverlayCornerRadius}">
        <Grid.ColumnDefinitions>
          <ColumnDefinition Width="*" />
          <ColumnDefinition Width="*" />
        </Grid.ColumnDefinitions>
        <ColorTile Background="{ThemeResource AccentAcrylicBackgroundFillColorBaseBrush}" ColorBrushName="AccentAcrylicBackgroundFillColorBaseBrush" :ColorExplanation="tr('Used for the bottom most layer of an acrylic surface only when the surface will use layers')" :ColorName="tr('Accent Acrylic Background / Base')" ShowSeparator="True" />
        <ColorTile Grid.Column="1" Background="{ThemeResource AccentAcrylicBackgroundFillColorDefaultBrush}" ColorBrushName="AccentAcrylicBackgroundFillColorDefaultBrush" :ColorExplanation="tr('Default acrylic recipe used for control flyouts and surfaces that live with in the context of an app')" :ColorName="tr('Accent Acrylic Background / Default')" ShowSeparator="False" />
      </Grid>
    </template>
  </StackPanel>
</template>

<script setup lang="ts">
import { galleryAcrylicEnabled } from '../../../utils/galleryMaterials';
import { Border } from 'winuionweb';
import ColorPageExample from './ColorPageExample.vue';
import ColorTile from './ColorTile.vue';
import { ColumnDefinition } from 'winuionweb';
import { Grid } from 'winuionweb';
import { StackPanel } from 'winuionweb';
import { SystemBackdropElement } from 'winuionweb';
import { TabViewItem } from 'winuionweb';
import { TextBlock } from 'winuionweb';
import { Hyperlink } from 'winuionweb/runtime';
import { DesktopAcrylicBackdrop, MicaBackdrop } from 'winuionweb/runtime';
import { useColorPageText } from './colorPageText';
const tr = useColorPageText();
</script>
