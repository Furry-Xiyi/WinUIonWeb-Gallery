<template>
  <ControlExample HeaderText="LottieLogo1" :Theme="theme" :Vue="markup">
    <ControlExample.Example>
      <div style="display: flex; align-items: center; gap: 16px">
        <AnimatedVisualPlayer ref="player" :Source="source" :AutoPlay="false" Width="80" Height="142" />
        <Button @click="player?.PlayAsync(0, 1, false)" :aria-label="$t('text.play')">
          <FontIcon Glyph="&#xE768;" />
        </Button>
      </div>
    </ControlExample.Example>
  </ControlExample>
</template>

<script setup>
import { ref } from 'vue';
import { AnimatedVisualPlayer } from 'winuionweb';
import { Button } from 'winuionweb';
import ControlExample from '../../components/ControlExample.vue';
import { FontIcon } from 'winuionweb';
import { createGalleryLottieLogoSource } from 'winuionweb/runtime';

defineProps({ theme: String });
const player = ref(null);
const source = createGalleryLottieLogoSource();
const markup = `import { createGalleryLottieLogoSource } from 'winuionweb';
const source = createGalleryLottieLogoSource();

<AnimatedVisualPlayer :Source="source" :AutoPlay="false" />`;
</script>
