<template>
  <Button :aria-label="label" v-bind="{ 'ToolTipService.ToolTip': label }" @Click="copy">
    <CopyFeedbackIcon :sequence="copySequence" :size="iconSize"><slot /></CopyFeedbackIcon>
  </Button>
</template>

<script setup lang="ts">
import { writeClipboardText } from 'winuionweb/system'
import { useI18n } from 'winuionweb/runtime';
import { Button } from 'winuionweb';
import { ref } from 'vue';
import { CopyFeedbackIcon } from 'winuionweb';

const { t } = useI18n();
const copySequence = ref(0);
const props = withDefaults(defineProps<{ text: string; label: string; copiedMessage: string; iconSize?: number }>(), { iconSize: 16 });
const emit = defineEmits<{ feedback: [message: string] }>();

async function copy() {
  try {
    await writeClipboardText(props.text);
    copySequence.value++;
    emit('feedback', props.copiedMessage);
  } catch (error) {
    emit('feedback', t('iconography.copyError', { reason: error instanceof Error ? error.message : String(error) }));
  }
}
</script>
