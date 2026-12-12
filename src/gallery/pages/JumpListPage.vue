<template>
  <ScrollViewer class="gallery-page-scroll" VerticalScrollBarVisibility="Auto" VerticalScrollMode="Auto">
    <StackPanel class="gallery-item-page jump-list-page">
      <InfoBar Margin="0,10,0,0" IsOpen="True" IsClosable="False" :Severity="available ? 'Informational' : 'Warning'"
        :Message="t(available ? 'shell.jump.ready' : desktop ? 'shell.jump.unavailable' : 'shell.platform.jumpWeb')" />
      <ControlExample SampleDefinition="JumpList\AddingTasksJumpList.txt" :HeaderText="t('shell.jump.example')"
        :Theme="pageTheme" :CSharp="csharp">
        <ControlExample.Example>
          <StackPanel Spacing="8">
            <TextBlock :Text="t('shell.jump.explanation')" TextWrapping="Wrap" />
            <StackPanel Orientation="Horizontal" Spacing="8">
              <Button :Content="t('shell.jump.add')" Style="{StaticResource AccentButtonStyle}" :IsEnabled="available && !busy" @Click="update(false)" />
              <Button :Content="t('shell.jump.clear')" :IsEnabled="available && !busy" @Click="update(true)" />
            </StackPanel>
            <TextBlock v-if="status" :Text="status" TextWrapping="Wrap" aria-live="polite" />
          </StackPanel>
        </ControlExample.Example>
      </ControlExample>
    </StackPanel>
  </ScrollViewer>
</template>

<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { Button, InfoBar, ScrollViewer, StackPanel, TextBlock } from 'winuionweb'
import { useI18n } from 'winuionweb/runtime'
import { createShellApi } from 'winuionweb/system'
import ControlExample from '../../components/ControlExample.vue'
import { getGalleryDesktopHost } from '../../utils/desktopHost'
import { createPageState } from '../../utils/pageState'
import sample from '../samples/JumpList/AddingTasksJumpList.txt?raw'

const { t } = useI18n()
const { pageTheme } = createPageState('jumplist')
const desktop = getGalleryDesktopHost()
const shell = createShellApi(desktop)
const available = ref(false)
const busy = ref(false)
const status = ref('')
const csharp = sample.match(/^--- c#\r?\n([\s\S]*?)(?=^--- |(?![\s\S]))/m)?.[1].trim() ?? ''

onMounted(async () => {
  try { available.value = (await shell.GetCapabilitiesAsync()).JumpList }
  catch { available.value = false }
})

async function update(clear: boolean) {
  if (!available.value || busy.value) return
  busy.value = true
  try {
    const items = [
      { Title: t('text.home'), Route: '#/home' },
      { Title: t('catalog.item.appnotification.title'), Route: '#/appnotification' },
      { Title: t('catalog.item.badgenotificationmanager.title'), Route: '#/badgenotificationmanager' },
    ]
    const success = await shell.SetJumpListAsync(clear ? [] : items)
    status.value = t(success ? clear ? 'shell.jump.cleared' : 'shell.jump.added' : 'shell.jump.failed')
  } catch {
    status.value = t('shell.jump.failed')
  } finally {
    busy.value = false
  }
}
</script>
