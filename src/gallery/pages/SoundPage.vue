<template>
  <Page>
    <ScrollViewer class="gallery-page-scroll" VerticalScrollBarVisibility="Auto" VerticalScrollMode="Auto">
      <StackPanel class="gallery-item-page sound-page">
        <StackPanel class="gallery-page-content">
          <ControlExample x:Name="Example1" SampleDefinition="Sound\TogglingSound.txt"
            :HeaderText="labels.togglingSound" :Theme="pageTheme">
            <ToggleSwitch x:Name="soundToggle" :IsOn="enabled" :OffContent="labels.off"
              :OnContent="labels.on" @update:IsOn="toggleSound" />
          </ControlExample>
          <ControlExample x:Name="Example2" SampleDefinition="Sound\SoundTogglingSpatialAudio.txt"
            :HeaderText="labels.togglingSpatial" :Theme="pageTheme">
            <StackPanel Orientation="Vertical">
              <CheckBox x:Name="spatialAudioBox" :Content="labels.enableSpatial"
                :IsEnabled="enabled" :IsChecked="spatial" @update:IsChecked="toggleSpatial" />
              <TextBlock Margin="0,5,0,0" FontStyle="Italic" TextWrapping="Wrap"
                Foreground="{ThemeResource TextFillColorSecondaryBrush}"
                Style="{ThemeResource CaptionTextBlockStyle}" :Text="labels.spatialRequirement" />
              <TextBlock v-if="enabled" Margin="0,4,0,0" TextWrapping="Wrap"
                Foreground="{ThemeResource TextFillColorSecondaryBrush}"
                Style="{ThemeResource CaptionTextBlockStyle}" :Text="labels.spatialWeb" />
            </StackPanel>
          </ControlExample>
          <ControlExample x:Name="Example3" SampleDefinition="Sound\PlaySpecificSystemSound.txt"
            :HeaderText="labels.playSpecific" :Theme="pageTheme">
            <StackPanel Orientation="Vertical" Spacing="5" HorizontalAlignment="Left">
              <Button ElementSoundMode="Off" v-for="([kind, name, zh], index) in sounds" :key="kind" :Tag="String(index)"
                :Content="'▶ ' + soundLabel(name, zh)" :aria-label="soundLabel(name, zh)"
                @Click="play(kind)" />
              <TextBlock v-if="playbackMessage" :Text="playbackMessage" role="status" TextWrapping="Wrap" />
            </StackPanel>
          </ControlExample>
        </StackPanel>
      </StackPanel>
    </ScrollViewer>
  </Page>
</template>

<script setup lang="ts">
import { inject, ref, type Ref } from 'vue'
import { Button, CheckBox, Page, ScrollViewer, StackPanel, TextBlock, ToggleSwitch } from 'winuionweb'
import { ElementSoundKind, ElementSoundPlayer, ElementSoundPlayerState, ElementSpatialAudioMode } from 'winuionweb/api'
import { useI18n } from 'winuionweb/runtime'
import ControlExample from '../../components/ControlExample.vue'
import { createPageState } from '../../utils/pageState'

const { locale } = useI18n()
const { pageTheme } = createPageState('sound', { inheritTheme: true })
const enabled = inject<Ref<boolean>>('uiSoundsEnabled', ref(ElementSoundPlayer.State === ElementSoundPlayerState.On))
const spatial = ref(enabled.value && ElementSoundPlayer.SpatialAudioMode === ElementSpatialAudioMode.On)
const playbackMessage = ref('')
const labels = locale === 'zh-CN'
  ? {
      togglingSound: '切换声音', off: '声音关闭', on: '声音开启',
      togglingSpatial: '切换空间音频', enableSpatial: '启用空间音频',
      spatialRequirement: '只有开启声音后才能启用空间音频！',
      spatialWeb: '此示例使用 Web Audio 模拟空间音频，不会更改 Windows 的空间音频设置。',
      playSpecific: '播放指定的系统音效', playbackFailed: '无法播放音效，请检查当前页面是否允许播放声音。',
    }
  : {
      togglingSound: 'Toggling Sound', off: 'Sound Off', on: 'Sound On',
      togglingSpatial: 'Toggling Spatial Audio', enableSpatial: 'Enable Spatial Audio',
      spatialRequirement: 'Can only enable spatial audio when sound is on!',
      spatialWeb: 'This sample uses Web Audio for spatial playback and does not change Windows spatial sound settings.',
      playSpecific: 'Play Specific System Sound', playbackFailed: 'Could not play the sound. Check whether audio playback is allowed on this page.',
    }

const sounds = [
  [ElementSoundKind.Focus, 'Focus', '聚焦'],
  [ElementSoundKind.Invoke, 'Invoke', '调用'],
  [ElementSoundKind.Show, 'Show', '显示'],
  [ElementSoundKind.Hide, 'Hide', '隐藏'],
  [ElementSoundKind.MovePrevious, 'MovePrevious', '移至上一项'],
  [ElementSoundKind.MoveNext, 'MoveNext', '移至下一项'],
  [ElementSoundKind.GoBack, 'GoBack', '返回'],
] as const

function soundLabel(name: string, zh: string) {
  return locale === 'zh-CN' ? zh : name
}

function toggleSound(value: boolean) {
  enabled.value = value
  playbackMessage.value = ''
  ElementSoundPlayer.State = value ? ElementSoundPlayerState.On : ElementSoundPlayerState.Off
  if (!value) toggleSpatial(false)
}

function toggleSpatial(value: boolean | null) {
  spatial.value = enabled.value && value === true
  ElementSoundPlayer.SpatialAudioMode = spatial.value ? ElementSpatialAudioMode.On : ElementSpatialAudioMode.Off
}

async function play(kind: ElementSoundKind) {
  if (!enabled.value) return
  playbackMessage.value = ''
  try {
    if (!await ElementSoundPlayer.Play(kind) && enabled.value) playbackMessage.value = labels.playbackFailed
  } catch {
    if (enabled.value) playbackMessage.value = labels.playbackFailed
  }
}
</script>
