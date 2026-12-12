<template>
  <Grid class="system-backdrop-window" :Background="windowBackground">
    <Grid.RowDefinitions>
      <RowDefinition Height="Auto" />
      <RowDefinition Height="*" />
    </Grid.RowDefinitions>
    <TitleBar x:Name="titleBar" PreferredHeightOption="Standard" :IsCaptionButtonsVisible="useElectronCaption || !desktopHost" :CaptionButtonsFramework="useElectronCaption ? 'Electron' : 'Tauri'" Title="{x:Bind Labels.windowTitle, Mode=OneWay}" IsBackButtonVisible="False" IsPaneToggleButtonVisible="False">
      <TitleBar.IconSource>
        <BitmapIconSource UriSource="{x:Bind AppIconUri, Mode=OneWay}" ShowAsMonochrome="False" />
      </TitleBar.IconSource>
    </TitleBar>
    <StackPanel
      Grid.Row="1"
      HorizontalAlignment="Center"
      VerticalAlignment="Center"
      Spacing="20">
      <TextBlock x:Name="tbChangeStatus" HorizontalAlignment="Center" TextWrapping="WrapWholeWords" Text="{x:Bind statusText, Mode=OneWay}" />
      <ComboBox
        x:Name="backdropComboBox"
        HorizontalAlignment="Stretch"
        Header="{x:Bind Labels.currentBackdrop, Mode=OneWay}"
        SelectedIndex="{x:Bind selectedBackdropIndex, Mode=TwoWay}"
        @SelectionChanged="BackdropComboBox_SelectionChanged">
        <ComboBoxItem Content="{x:Bind Labels.mica, Mode=OneWay}" />
        <ComboBoxItem Content="{x:Bind Labels.micaAlt, Mode=OneWay}" />
        <ComboBoxItem Content="{x:Bind Labels.acrylic, Mode=OneWay}" />
        <ComboBoxItem Content="{x:Bind Labels.none, Mode=OneWay}" />
      </ComboBox>
      <ComboBox
        x:Name="themeComboBox"
        HorizontalAlignment="Stretch"
        Header="{x:Bind Labels.windowTheme, Mode=OneWay}"
        SelectedIndex="{x:Bind selectedThemeIndex, Mode=TwoWay}"
        @SelectionChanged="ThemeComboBox_SelectionChanged">
        <ComboBoxItem Content="{x:Bind Labels.defaultTheme, Mode=OneWay}" />
        <ComboBoxItem Content="{x:Bind Labels.lightTheme, Mode=OneWay}" />
        <ComboBoxItem Content="{x:Bind Labels.darkTheme, Mode=OneWay}" />
      </ComboBox>
    </StackPanel>
  </Grid>
</template>

<script setup lang="ts">
import { getGalleryDesktopHost, hasGalleryWindowControls } from '../../../utils/desktopHost'
const desktopHost = getGalleryDesktopHost()
const useElectronCaption = hasGalleryWindowControls()

import { ComboBox } from 'winuionweb'
import { ComboBoxItem } from 'winuionweb/runtime'
import { Grid } from 'winuionweb'
import { RowDefinition } from 'winuionweb'
import { StackPanel } from 'winuionweb'
import { TextBlock } from 'winuionweb'
import { TitleBar } from 'winuionweb'
import { BitmapIconSource } from 'winuionweb/runtime'
import { type SystemBackdropWindowHandle } from 'winuionweb/runtime'
import type { SampleBackdropType } from './mountSystemBackdropsWindow'
import { useSystemBackdropSampleWindow } from './useSystemBackdropSampleWindow'

const props = defineProps<{ handle: SystemBackdropWindowHandle; allowedBackdrops: SampleBackdropType[] }>()
const { Labels, statusText, windowBackground, backdropItems, selectedBackdropIndex, selectedThemeIndex, BackdropComboBox_SelectionChanged, ThemeComboBox_SelectionChanged } = useSystemBackdropSampleWindow(props)
</script>

<style>
.system-backdrop-window { width: 100%; height: 100%; min-width: 0; min-height: 240px; color: var(--text-primary); }
.system-backdrop-window > .win-stack-panel { width: min(420px, calc(100% - 40px)); min-width: min(280px, calc(100% - 40px)) !important; max-width: calc(100% - 40px); }
.system-backdrop-window .win-textblock { overflow-wrap: anywhere; }
</style>
