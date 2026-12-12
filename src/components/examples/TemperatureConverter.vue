<script setup lang="ts">
import { ref } from 'vue'
import { Button, StackPanel, TextBlock, TextBox, useI18n } from 'winuionweb'
const { locale } = useI18n()
const celsius = ref('')
const result = ref('')
function convert() {
  const value = Number(celsius.value)
  const chinese = locale === 'zh-CN'
  result.value = celsius.value.trim() && Number.isFinite(value)
    ? (chinese ? "华氏度：" : "Fahrenheit: ") + (value * 9 / 5 + 32).toFixed(2) + "°F"
    : chinese ? "输入无效" : "Invalid input!"
}
</script>
<template>
  <StackPanel Spacing="8">
    <TextBox Width="200" HorizontalAlignment="Left" :Text="celsius" :Header="locale === 'zh-CN' ? '输入摄氏温度' : 'Enter Temperature in Celsius'" :PlaceholderText="locale === 'zh-CN' ? '摄氏度' : 'Celsius'" @update:Text="celsius = $event" />
    <Button Width="200" :IsEnabled="Boolean(celsius.trim())" :Content="locale === 'zh-CN' ? '转换为华氏度' : 'Convert to Fahrenheit'" @click="convert" />
    <TextBlock FontWeight="SemiBold" :Text="result" />
  </StackPanel>
</template>
