<template>
  <TitleBar
    class="gallery-sample-titlebar"
    :Title="title"
    :PreferredHeightOption="galleryTitleBarHeight"
    AutoRefreshDragRegions="True"
    :IsCaptionButtonsVisible="captionPolicy.visible"
    :CaptionButtonsFramework="captionPolicy.framework"
    IsBackButtonVisible="False"
    IsPaneToggleButtonVisible="False">
    <TitleBar.IconSource>
      <ImageIconSource :ImageSource="appIcon" />
    </TitleBar.IconSource>
  </TitleBar>
</template>

<script setup lang="ts">
import { inject, unref, watch, type Ref } from 'vue'
import { TitleBar } from 'winuionweb'
import { ImageIconSource, xamlThemeKey } from 'winuionweb/runtime'
import appIcon from '../../assets/AppIcon.ico'
import { galleryCaptionPolicy, galleryTitleBarHeight, getGalleryCaptionHost } from '../../utils/desktopHost'

defineProps<{ title: string }>()
const host = getGalleryCaptionHost()
const captionPolicy = galleryCaptionPolicy(host)
const resolvedTheme = inject<Ref<'light' | 'dark'> | 'light' | 'dark'>(xamlThemeKey, 'light')
watch(() => unref(resolvedTheme), theme => {
  void host?.SetTitleBarTheme?.(theme === 'dark').catch(error => console.warn(error))
}, { immediate: true })
</script>

<style>
.win-grid.win-titlebar.gallery-sample-titlebar { overflow: clip visible; }
</style>