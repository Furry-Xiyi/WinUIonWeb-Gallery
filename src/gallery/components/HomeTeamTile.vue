<template>
  <Border class="home-team-tile" CornerRadius="{StaticResource OverlayCornerRadius}" BorderThickness="1"
          Background="{ThemeResource CardBackgroundFillColorDefaultBrush}"
          BorderBrush="{ThemeResource CardStrokeColorDefaultBrush}">
    <StackPanel Spacing="8">
      <TextBlock :Text="t('catalog.home.team.title')" Style="{StaticResource BodyStrongTextBlockStyle}" />
      <StackPanel Spacing="2">
        <HyperlinkButton v-for="member in members" :key="member.handle" class="home-team-link"
                         Padding="6,3" HorizontalContentAlignment="Stretch"
                         :NavigateUri="'https://github.com/' + member.handle" TargetName="_blank">
          <StackPanel class="home-team-row" Orientation="Horizontal" Spacing="8">
            <Image class="home-team-avatar" :Source="member.avatar" Width="24" Height="24"
                   Stretch="UniformToFill" IsHitTestVisible="False" AutomationProperties.AccessibilityView="Raw" />
            <StackPanel class="home-team-labels">
              <TextBlock :Text="member.name" TextWrapping="Wrap"
                         Foreground="{ThemeResource TextFillColorPrimaryBrush}" />
              <TextBlock :Text="member.role" Style="{StaticResource CaptionTextBlockStyle}"
                         Foreground="{ThemeResource TextFillColorSecondaryBrush}" />
            </StackPanel>
            <FontIcon class="home-team-external" Glyph="&#xE7AC;" FontSize="12" aria-hidden="true"
                      Foreground="{ThemeResource TextFillColorSecondaryBrush}" />
          </StackPanel>
        </HyperlinkButton>
      </StackPanel>
    </StackPanel>
  </Border>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { Border, FontIcon, HyperlinkButton, Image, StackPanel, TextBlock } from 'winuionweb';
import { useI18n } from 'winuionweb/runtime';
import ownerAvatar from '../../assets/Furry-Xiyi-Avatar.jpg';
import xiaowuminAvatar from '../../assets/xiaowumin-mark-avatar.png';
import zhouchentaoAvatar from '../../assets/zhouchentao666-avatar.png';

const { t } = useI18n();
const members = computed(() => [
  { handle: 'Furry-Xiyi', name: t('catalog.home.team.owner'), role: t('catalog.home.team.maintainer'), avatar: ownerAvatar },
  { handle: 'xiaowumin-mark', name: 'xiaowumin-mark', role: t('catalog.home.team.collaborator'), avatar: xiaowuminAvatar },
  { handle: 'zhouchentao666', name: 'zhouchentao666', role: t('catalog.home.team.collaborator'), avatar: zhouchentaoAvatar },
]);
</script>

<style scoped>
.home-team-tile { min-width: 0; align-self: stretch; padding: 16px; }
.home-team-link { width: 100%; white-space: normal; }
.home-team-row { width: 100%; min-width: 0; align-items: center; }
.home-team-avatar { flex: 0 0 24px; border-radius: 50%; overflow: hidden; }
.home-team-labels { flex: 1 1 auto; min-width: 0; text-align: left; overflow-wrap: anywhere; }
.home-team-external { flex: 0 0 auto; }
</style>

