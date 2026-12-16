<template>
  <Grid class="window-sample-recovery">
    <Grid.RowDefinitions><RowDefinition Height="Auto" /><RowDefinition Height="*" /></Grid.RowDefinitions>
    <GallerySampleTitleBar v-if="standardCaption" :title="Labels.title" />
    <TitleBar v-else PreferredHeightOption="Standard" :IsCaptionButtonsVisible="useElectronCaption || !desktopHost" :CaptionButtonsFramework="useElectronCaption ? 'Electron' : 'Tauri'" Title="{x:Bind Labels.title, Mode=OneWay}">
      <TitleBar.IconSource><BitmapIconSource UriSource="{x:Bind AppIconUri, Mode=OneWay}" ShowAsMonochrome="False" /></TitleBar.IconSource>
    </TitleBar>
    <StackPanel Grid.Row="1" MaxWidth="640" Padding="32,24" Spacing="16">
      <TextBlock Text="{x:Bind Labels.failure, Mode=OneWay}" TextWrapping="WrapWholeWords" />
      <Button Content="{x:Bind Labels.retry, Mode=OneWay}" Click="Retry_Click" HorizontalAlignment="Left" />
    </StackPanel>
  </Grid>
</template>

<script setup lang="ts">
import GallerySampleTitleBar from '../../components/GallerySampleTitleBar.vue'
import { getGalleryDesktopHost, hasGalleryWindowControls } from '../../../utils/desktopHost'
const desktopHost = getGalleryDesktopHost()
const useElectronCaption = hasGalleryWindowControls()

import { computed, provide } from 'vue'
import appIconUrl from '../../../assets/AppIcon.ico'
import { Button } from 'winuionweb'
import { Grid } from 'winuionweb'
import { RowDefinition } from 'winuionweb'
import { StackPanel } from 'winuionweb'
import { TextBlock } from 'winuionweb'
import { TitleBar } from 'winuionweb'
import { BitmapIconSource } from 'winuionweb/runtime'
import { useI18n } from 'winuionweb/runtime'
import { xamlScopeKey } from 'winuionweb/runtime'
import type { WindowSampleRecoveryFailure } from './mountSystemBackdropsWindow'
const props = defineProps<{ context: WindowSampleRecoveryFailure }>()
const standardCaption = computed(() => props.context.Kind === 'SystemBackdrops' || props.context.Kind === 'CreateMultipleWindows')
const { t } = useI18n()
const Labels = computed(() => ({
  title: t(props.context.Kind === 'TitleBarDragRegions' ? 'sample.titlebar.drag-window-title' : props.context.Kind === 'TitleBarEndToEnd' ? 'sample.titlebar.end-window-title' : props.context.Kind === 'CreateMultipleWindows' ? 'sample.multiplewindows.child-window-title' : 'sample.systembackdrops.window-title'),
  failure: t('sample.systembackdrops.window-recovery-failed'), retry: t('sample.systembackdrops.retry-connection'),
}))
const Retry_Click = () => window.location.reload()
provide(xamlScopeKey, { Labels, AppIconUri: appIconUrl, Retry_Click })
</script>

<style>
.window-sample-recovery { width: 100%; height: 100%; color: var(--text-primary); background: var(--app-bg); }
</style>
