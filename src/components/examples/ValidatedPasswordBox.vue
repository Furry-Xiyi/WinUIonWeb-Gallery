<script setup lang="ts">
import { computed, watch } from 'vue'
import { FontIcon, PasswordBox, StackPanel, TextBlock, useI18n } from 'winuionweb'
const props = withDefaults(defineProps<{ header: string; placeholder: string; minLength?: number }>(), { minLength: 8 })
const emit = defineEmits<{ validationChanged: [valid: boolean] }>()
const password = defineModel<string>({ default: '' })
const { locale } = useI18n()
const t = (en: string, zh: string) => locale === 'zh-CN' ? zh : en
const issues = computed(() => [
  !/\p{Lu}/u.test(password.value) ? t('Missing uppercase', '缺少大写字母') : '',
  !/\p{Nd}/u.test(password.value) ? t('Missing number', '缺少数字') : '',
  password.value.length < props.minLength ? t('Too short!', '密码太短！') : '',
].filter(Boolean))
const valid = computed(() => issues.value.length === 0)
const messages = computed(() => valid.value ? [t('Password is valid', '密码有效')] : issues.value)
const brush = computed(() => valid.value ? '{ThemeResource SystemFillColorSuccessBrush}' : '{ThemeResource SystemFillColorCriticalBrush}')
watch(valid, value => emit('validationChanged', value), { immediate: true })
</script>
<template>
  <StackPanel Spacing="4">
    <PasswordBox :Password="password" :Header="header" :PlaceholderText="placeholder" @update:Password="password = $event" />
    <StackPanel v-if="password" aria-live="polite">
      <StackPanel v-for="message in messages" :key="message" Orientation="Horizontal" Spacing="4">
        <FontIcon :Glyph="valid ? '\uE930' : '\uEA39'" FontSize="14" :Foreground="brush" />
        <TextBlock :Text="message" :Foreground="brush" TextWrapping="Wrap" />
      </StackPanel>
    </StackPanel>
  </StackPanel>
</template>
