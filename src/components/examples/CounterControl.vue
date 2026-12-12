<script setup lang="ts">
import { ref } from 'vue'
import { Button, StackPanel, TextBlock, useI18n } from 'winuionweb'
const props = defineProps<{ mode: 'increment' | 'decrement' }>()
const { locale } = useI18n()
const count = ref(0)
function change() { count.value += props.mode === "increment" ? 1 : -1 }
</script>
<template>
  <StackPanel HorizontalAlignment="Left" Spacing="8">
    <TextBlock FontSize="20" HorizontalAlignment="Center" :Text="String(count)" AutomationProperties.LiveSetting="Polite" :AutomationProperties.Name="locale === 'zh-CN' ? '计数器值' : 'Counter value'" />
    <Button HorizontalAlignment="Center" MinWidth="100" :Content="mode === 'increment' ? (locale === 'zh-CN' ? '增加' : 'Increase') : (locale === 'zh-CN' ? '减少' : 'Decrease')" @click="change" />
  </StackPanel>
</template>
