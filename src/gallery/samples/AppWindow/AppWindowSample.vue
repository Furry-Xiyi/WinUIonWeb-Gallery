<template>
  <Grid class="appwindow-sample-root" :Background="Mica ? 'Transparent' : '{ThemeResource SolidBackgroundFillColorBaseBrush}'">
    <StackPanel HorizontalAlignment="Center" VerticalAlignment="Center" :Spacing="commands ? 10 : 8">
      <template v-if="Mode === 'custom'">
        <Button data-window-action="hide" Width="200" :Content="t('appwindow.action.hide')" :ToolTipService.ToolTip="t('appwindow.tip.hide')" @Click="() => Action('hide')" />
        <Button data-window-action="show" Width="200" :ToolTipService.ToolTip="t('appwindow.tip.show')" @Click="() => Action('show')">
          <TextBlock :Text="t('appwindow.action.show')" TextWrapping="WrapWholeWords" TextAlignment="Center" />
        </Button>
      </template>
      <template v-else-if="commands">
        <Button data-window-action="maximize" Width="200" :Content="t(IsMaximized ? 'appwindow.action.unmaximize' : 'appwindow.action.maximize')" :IsEnabled="Maximizable || IsMaximized" @Click="() => Action('maximize')" />
        <Button data-window-action="minimize" Width="200" :Content="t('appwindow.action.minimize')" :IsEnabled="Minimizable" @Click="() => Action('minimize')" />
        <Button data-window-action="restore" Width="200" :IsEnabled="Minimizable" @Click="() => Action('restore')">
          <TextBlock :Text="t('appwindow.action.restore')" TextWrapping="WrapWholeWords" TextAlignment="Center" />
        </Button>
      </template>
      <template v-else-if="Mode === 'modal'">
        <TextBlock class="appwindow-sample-title" :Text="t('appwindow.heading.modal')" Style="{ThemeResource TitleTextBlockStyle}" TextAlignment="Center" />
        <TextBlock :Text="t('appwindow.sample.modal')" Style="{ThemeResource BodyTextBlockStyle}" TextAlignment="Center" TextWrapping="Wrap" />
        <StackPanel Orientation="Horizontal" HorizontalAlignment="Center" Spacing="8">
          <Button data-close Width="80" :Content="t('appwindow.action.ok')" @Click="closeWindow" />
          <Button data-window-action="cancel" Width="80" :Content="t('appwindow.action.cancel')" @Click="closeWindow" />
        </StackPanel>
      </template>
      <TextBlock v-else class="appwindow-sample-title" :Text="t('appwindow.sample.' + Mode)"
        :Style="Mode === 'compact' ? undefined : '{ThemeResource TitleTextBlockStyle}'" TextAlignment="Center" TextWrapping="Wrap" />
      <Button v-if="Mode === 'custom' || commands || Mode === 'fullscreen'" data-close Width="200" HorizontalAlignment="Center"
        :Margin="Mode === 'fullscreen' ? '0' : '0,16,0,0'" :AutomationProperties.Name="CloseLabel"
        :ToolTipService.ToolTip="Mode === 'custom' ? t('appwindow.tip.close') : undefined" @Click="closeWindow">
        <StackPanel Orientation="Horizontal" VerticalAlignment="Center">
          <SymbolIcon Symbol="Cancel" Foreground="{ThemeResource SystemFillColorCriticalBrush}" Margin="0,0,4,0" />
          <TextBlock :Text="CloseLabel" Foreground="{ThemeResource SystemFillColorCriticalBrush}" />
        </StackPanel>
      </Button>
    </StackPanel>
  </Grid>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { Button, Grid, StackPanel, SymbolIcon, TextBlock } from 'winuionweb'
import { useI18n } from 'winuionweb/runtime'
import type { AppWindowSampleMode } from 'winuionweb/windowing'
const props = defineProps<{
  Mode: AppWindowSampleMode; Mica: boolean; CloseLabel: string; Maximizable: boolean; Minimizable: boolean; IsMaximized: boolean;
  Action: (action: string) => void
}>()
const { t } = useI18n()
const commands = computed(() => props.Mode === 'overlapped' || props.Mode === 'limits')
const closeWindow = () => props.Action('close')
</script>

<style scoped>
.appwindow-sample-root { width: 100%; height: 100%; }
</style>
