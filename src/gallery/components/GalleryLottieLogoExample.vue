<template>
  <ControlExample HeaderText="LottieLogo1" :Theme="theme" :Xaml="markup">
    <ControlExample.Example>
      <div style="display: flex; align-items: center; gap: 16px">
        <AnimatedVisualPlayer ref="player" :Source="source" :AutoPlay="false" Width="80" Height="142" />
        <Button @click="playLogo" :aria-label="$t('text.play')">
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
const playLogo = () => player.value?.PlayAsync(0, 1, false);
const markup = `<StackPanel Orientation="Horizontal" Spacing="16">
  <AnimatedVisualPlayer x:Name="Player" Source="{x:Bind source}"
                        AutoPlay="False" Width="80" Height="142" />
  <Button Click="playLogo" AutomationProperties.Name="Play">
    <FontIcon Glyph="&#xE768;" />
  </Button>
</StackPanel>`;
</script>
