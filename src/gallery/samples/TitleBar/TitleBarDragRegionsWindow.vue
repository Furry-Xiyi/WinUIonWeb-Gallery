<template>
  <ToolTipService />
  <Grid class="titlebar-sample-window">
    <Grid.RowDefinitions><RowDefinition Height="Auto" /><RowDefinition Height="*" /></Grid.RowDefinitions>
    <TitleBar x:Name="titleBar" PreferredHeightOption="Tall" :IsCaptionButtonsVisible="useElectronCaption || !desktopHost" :CaptionButtonsFramework="useElectronCaption ? 'Electron' : 'Tauri'" Title="{x:Bind Labels.title, Mode=OneWay}" Subtitle="{x:Bind Labels.subtitle, Mode=OneWay}">
      <TitleBar.Resources><HorizontalAlignment x:Key="TitleBarContentHorizontalAlignment">Stretch</HorizontalAlignment></TitleBar.Resources>
      <TitleBar.IconSource><ImageIconSource ImageSource="{x:Bind AppIconUri, Mode=OneWay}" /></TitleBar.IconSource>
      <TitleBar.Content>
        <Grid ColumnSpacing="8" HorizontalAlignment="Stretch">
          <Grid.ColumnDefinitions><ColumnDefinition Width="*" /><ColumnDefinition Width="Auto" /></Grid.ColumnDefinitions>
          <TitleBarSampleSearch HorizontalAlignment="Stretch" VerticalAlignment="Stretch" :PlaceholderText="Labels.search" />
          <StackPanel x:Name="RightHeaderPanel" Grid.Column="1" Orientation="Horizontal" Spacing="8" VerticalAlignment="Center">
            <ExtraButtonsOutlet />
            <Button x:Name="StatusBadge" VerticalAlignment="Center" Click="StatusBadge_Click" Content="{x:Bind Labels.status, Mode=OneWay}" Style="{StaticResource AccentButtonStyle}" />
          </StackPanel>
        </Grid>
      </TitleBar.Content>
    </TitleBar>
    <ScrollViewer Grid.Row="1" Padding="32,24">
      <StackPanel MaxWidth="640" Spacing="16">
        <TextBlock Style="{ThemeResource SubtitleTextBlockStyle}" Text="{x:Bind Labels.heading, Mode=OneWay}" />
        <TextBlock TextWrapping="WrapWholeWords" Text="{x:Bind Labels.guidance, Mode=OneWay}" />
        <TextBlock Style="{ThemeResource BodyStrongTextBlockStyle}" Text="{x:Bind Labels.badgeHeading, Mode=OneWay}" />
        <TextBlock Foreground="{ThemeResource TextFillColorSecondaryBrush}" Text="{x:Bind Labels.badgeGuidance, Mode=OneWay}" TextWrapping="WrapWholeWords" />
        <RadioButtons x:Name="BadgeIsDragRegionRadios" SelectedIndex="{x:Bind badgeDragRegionIndex, Mode=TwoWay}" SelectionChanged="BadgeIsDragRegionRadios_SelectionChanged">
          <x:String x:Uid="sample.titlebar.badge-unset" /><x:String x:Uid="sample.titlebar.badge-true" /><x:String x:Uid="sample.titlebar.badge-false" />
        </RadioButtons>
        <TextBlock Style="{ThemeResource BodyStrongTextBlockStyle}" Text="{x:Bind Labels.dynamicHeading, Mode=OneWay}" />
        <TextBlock Foreground="{ThemeResource TextFillColorSecondaryBrush}" Text="{x:Bind Labels.dynamicGuidance, Mode=OneWay}" TextWrapping="WrapWholeWords" />
        <StackPanel Orientation="Horizontal" Spacing="8"><Button Click="ToggleExtraButton_Click" Content="{x:Bind Labels.toggleExtra, Mode=OneWay}" /><Button Click="RecomputeDragRegions_Click" Content="{x:Bind Labels.recompute, Mode=OneWay}" /></StackPanel>
        <TextBlock x:Name="StatusText" Foreground="{ThemeResource TextFillColorSecondaryBrush}" Text="{x:Bind displayedStatus, Mode=OneWay}" TextWrapping="WrapWholeWords" />
      </StackPanel>
    </ScrollViewer>
  </Grid>
</template>

<script setup lang="ts">
import appIconUrl from '../../../assets/AppIcon.ico?url'
import { getGalleryDesktopHost, hasGalleryWindowControls } from '../../../utils/desktopHost'
const desktopHost = getGalleryDesktopHost()
const useElectronCaption = hasGalleryWindowControls()

import { computed, defineComponent, h, onBeforeUnmount, onMounted, provide, ref, shallowReactive } from 'vue'
import TitleBarSampleSearch from './TitleBarSampleSearch.vue'
import { Button } from 'winuionweb'
import { ColumnDefinition } from 'winuionweb'
import { Grid } from 'winuionweb'
import { RadioButtons } from 'winuionweb'
import { RowDefinition } from 'winuionweb'
import { ScrollViewer } from 'winuionweb'
import { StackPanel } from 'winuionweb'
import { TextBlock } from 'winuionweb'
import { TitleBar } from 'winuionweb'
import { ToolTipService } from 'winuionweb'
import { ImageIconSource } from 'winuionweb/runtime'
import { XamlString } from 'winuionweb/runtime'
import { useI18n } from 'winuionweb/runtime'
import { xamlNameScopeKey, xamlScopeKey } from 'winuionweb/runtime'
import { type SystemBackdropWindowHandle } from 'winuionweb/runtime'
import { readWindowSampleState, writeWindowSampleState } from '../SystemBackdrops/mountSystemBackdropsWindow'
const HorizontalAlignment = defineComponent({ name: 'HorizontalAlignment', __xamlPrimitive: 'HorizontalAlignment', setup: () => () => null })
const props = defineProps<{ handle: SystemBackdropWindowHandle }>()
const { t } = useI18n()
const Labels = computed(() => ({ title: t('sample.titlebar.drag-title'), subtitle: t('sample.titlebar.drag-subtitle'), search: t('sample.titlebar.search'), status: t('sample.titlebar.status-badge'), heading: t('sample.titlebar.custom-drag-title'), guidance: t('sample.titlebar.drag-guidance'), badgeHeading: t('sample.titlebar.badge-heading'), badgeGuidance: t('sample.titlebar.badge-guidance'), badgeUnset: t('sample.titlebar.badge-unset'), badgeTrue: t('sample.titlebar.badge-true'), badgeFalse: t('sample.titlebar.badge-false'), dynamicHeading: t('sample.titlebar.dynamic-heading'), dynamicGuidance: t('sample.titlebar.dynamic-guidance'), toggleExtra: t('sample.titlebar.toggle-extra'), recompute: t('sample.titlebar.recompute') }))
const names = shallowReactive<Record<string, any>>({})
const restored = readWindowSampleState<{ BadgeDragRegionIndex: number; ExtraButton: boolean; StatusText: string }>()
const badgeDragRegionIndex = ref([0, 1, 2].includes(restored.BadgeDragRegionIndex as number) ? restored.BadgeDragRegionIndex as number : 0)
const statusText = ref(typeof restored.StatusText === 'string' ? restored.StatusText : ''), hostNotice = ref('')
const displayedStatus = computed(() => statusText.value || hostNotice.value)
const extraButtons = ref<Array<{ Content: string }>>(restored.ExtraButton ? [{ Content: t('sample.titlebar.extra') }] : [])
const saveState = () => writeWindowSampleState({ BadgeDragRegionIndex: badgeDragRegionIndex.value, ExtraButton: extraButtons.value.length > 0, StatusText: statusText.value })
const ExtraButtonsOutlet = defineComponent({ setup: () => () => extraButtons.value.map(item => h(Button, { Content: item.Content, VerticalAlignment: 'Center' })) })
const BadgeIsDragRegionRadios_SelectionChanged = (sender: { SelectedIndex: number }) => {
  badgeDragRegionIndex.value = sender.SelectedIndex
  if (sender.SelectedIndex === 0) names.StatusBadge?.ClearValue(TitleBar.IsDragRegionProperty)
  else TitleBar.SetIsDragRegion(names.StatusBadge, sender.SelectedIndex === 1)
  saveState()
}
const StatusBadge_Click = () => { statusText.value = t('sample.titlebar.badge-clicked'); saveState() }
const ToggleExtraButton_Click = () => { const add = !extraButtons.value.length; extraButtons.value = add ? [{ Content: t('sample.titlebar.extra') }] : []; statusText.value = t(add ? 'sample.titlebar.extra-added' : 'sample.titlebar.extra-removed'); saveState() }
const RecomputeDragRegions_Click = () => { names.titleBar?.RecomputeDragRegions(); statusText.value = t('sample.titlebar.recomputed'); saveState() }
let stop: (() => void) | undefined
onMounted(() => { stop = props.handle.Subscribe(state => { hostNotice.value = state.Reason === 'NativeBackdropUnavailable' ? t('sample.titlebar.browser-host-unavailable') : '' }) })
onBeforeUnmount(() => { saveState(); stop?.() })
provide(xamlNameScopeKey, names)
provide(xamlScopeKey, { Labels, AppIconUri: appIconUrl, displayedStatus, badgeDragRegionIndex, BadgeIsDragRegionRadios_SelectionChanged, StatusBadge_Click, ToggleExtraButton_Click, RecomputeDragRegions_Click })
</script>

<style>
.titlebar-sample-window { width: 100%; height: 100%; min-width: 0; min-height: 0; color: var(--text-primary); }
.titlebar-sample-window .win-textblock { overflow-wrap: anywhere; }
.titlebar-sample-window .win-stack-panel { max-width: 100%; min-width: 0; }
</style>
