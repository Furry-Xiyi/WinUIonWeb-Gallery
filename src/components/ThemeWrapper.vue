<template>
  <div
    class="example-theme-wrapper"
    :class="themeClass"
    :data-theme="resolvedTheme">
    <slot></slot>
  </div>
</template>

<script setup lang="ts">
import { computed, inject, onBeforeUnmount, onMounted, provide, ref, unref } from 'vue';
import { xamlThemeKey } from 'winuionweb/runtime';

const props = defineProps<{
  theme?: 'light' | 'dark' | 'system';
}>();

const inheritedTheme = inject(xamlThemeKey, null);
const themeRevision = ref(0);
const systemTheme = typeof window !== 'undefined' ? window.matchMedia('(prefers-color-scheme: dark)') : null;
let themeObserver: MutationObserver | undefined;
const refreshTheme = () => { themeRevision.value += 1; };
onMounted(() => {
  themeObserver = new MutationObserver(refreshTheme);
  themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ['class', 'data-theme'] });
  systemTheme?.addEventListener('change', refreshTheme);
});
onBeforeUnmount(() => {
  themeObserver?.disconnect();
  systemTheme?.removeEventListener('change', refreshTheme);
});
const resolvedTheme = computed(() => {
  themeRevision.value;
  if (!props.theme || props.theme === 'system') {
    const parentTheme = unref(inheritedTheme);
    if (parentTheme === 'light' || parentTheme === 'dark') return parentTheme;
    const html = document.documentElement;
    if (html.classList.contains('theme-dark') || html.dataset.theme === 'dark') return 'dark';
    if (html.classList.contains('theme-light') || html.dataset.theme === 'light') return 'light';
    if (systemTheme?.matches) {
      return 'dark';
    }
    return 'light';
  }
  return props.theme;
});

const themeClass = computed(() => {
  return `theme-${resolvedTheme.value}`;
});

provide('winuiTheme', resolvedTheme);
provide(xamlThemeKey, resolvedTheme);
</script>

<style>
/* 主题包装器为子组件提供独立的主题上下文 */
.example-theme-wrapper {
  display: contents;
}

/* These aliases must resolve in the requested theme's resource scope.
   An alias inherited after resolving on html retains html's old color. */

/* Light theme overrides */
.example-theme-wrapper.theme-light[data-theme="light"],
.win-theme-scope.theme-light {
  color-scheme: light;
  /* ListView group headers are an opaque surface, including when sticky. */
  --ListViewHeaderItemBackground: var(--SolidBackgroundFillColorBaseBrush, #F3F3F3);
  --GalleryBackgroundBrush: var(--SolidBackgroundFillColorBaseBrush, #F3F3F3);
  --GalleryBorderBrush: var(--CardStrokeColorDefaultBrush, rgba(0, 0, 0, 0.06));
  --ControlExampleDisplayBrush: var(--SolidBackgroundFillColorBaseBrush, #F3F3F3);
  --ContentDialogCommandSpaceBackground: #F3F3F3;
  --OverlayCornerRadius: 8px;
  --TeachingTipTransientBackground: var(--AcrylicInAppFillColorDefaultBrush, var(--flyout-bg));
  --text-primary: #000000e4;
  --text-secondary: #0000009e;
  --text-tertiary: #00000072;
  --text-disabled: #0000005c;

  --ctrl-fill-default: rgba(255, 255, 255, 0.7);
  --ctrl-fill-secondary: rgba(249, 249, 249, 0.5);
  --ctrl-fill-tertiary: rgba(249, 249, 249, 0.3);
  --ctrl-fill-disabled: rgba(249, 249, 249, 0.3);
  --ctrl-fill-input-active: #FFFFFF;
  --control-fill-color-input-active: var(--ctrl-fill-input-active);
  --control-fill-input-active: var(--ctrl-fill-input-active);

  --ctrl-border-rest: rgba(0, 0, 0, 0.06);
  --ctrl-border: rgba(0, 0, 0, 0.058824);
  --ctrl-border-accent: rgba(0, 0, 0, 0.160784);
  --ctrl-strong-fill: rgba(0, 0, 0, 0.45);
  --ctrl-strong-fill-disabled: rgba(0, 0, 0, 0.32);
  --ctrl-solid-fill: #FFFFFF;
  --control-example-display-bg: #FFFFFF;
  --accent-border: rgba(255, 255, 255, 0.078431);
  --accent-border-accent: rgba(0, 0, 0, 0.40);
  --ButtonBorderBrushDefaultTop: var(--ControlStrokeColorDefaultBrush);
  --ButtonBorderBrushDefaultBottom: var(--ControlStrokeColorSecondaryBrush);
  --AccentButtonBorderBrushDefault: var(--ControlStrokeColorOnAccentDefaultBrush);
  --AccentButtonBorderBrushDefaultBottom: var(--ControlStrokeColorOnAccentSecondaryBrush);
  --ctrl-elevation-top: rgba(255, 255, 255, 0.08);
  --ctrl-elevation-bottom: rgba(0, 0, 0, 0.16);
  --ctrl-stroke-default: rgba(0, 0, 0, 0.0578);
  --ctrl-strong-stroke: rgba(0, 0, 0, 0.6555);
  --ctrl-strong-stroke-disabled: rgba(0, 0, 0, 0.3665);

  --subtle-secondary: #00000009;
  --subtle-tertiary: #00000006;
  --subtle-fill-color-secondary: var(--subtle-secondary);
  --subtle-fill-color-tertiary: var(--subtle-tertiary);
  /* Match the WinUI checkbox brushes used over images. */
  --control-stroke-color-default: var(--ctrl-border);

  --card-bg-default: #ffffffb3;
  --card-bg-secondary: #f6f6f680;
  --card-bg: var(--card-bg-default);
  --card-stroke: #0000000f;
  --stroke-divider: #0000000f;
  --stroke-surface-flyout: rgba(0, 0, 0, 0.06);
  --flyout-border: rgba(0, 0, 0, 0.06);
  --flyout-bg: rgba(252, 252, 252, 0.92);
  --flyout-background: var(--flyout-bg);
  --AcrylicInAppFillColorDefaultBrush: var(--flyout-bg);
  --ToolTipBackgroundBrush: var(--AcrylicInAppFillColorDefaultBrush);
  --layer-default: rgba(255, 255, 255, 0.50);
  --layer-fill-color-default: var(--layer-default);
  --surface-stroke-color-flyout: var(--stroke-surface-flyout);
  --divider-stroke: var(--stroke-divider);
}

/* Dark theme overrides */
.example-theme-wrapper.theme-dark[data-theme="dark"],
.win-theme-scope.theme-dark {
  color-scheme: dark;
  /* Keep the sticky header opaque so scrolled content cannot show through. */
  --ListViewHeaderItemBackground: var(--SolidBackgroundFillColorBaseBrush, #202020);
  --GalleryBackgroundBrush: var(--SolidBackgroundFillColorBaseBrush, #202020);
  --GalleryBorderBrush: var(--CardStrokeColorDefaultBrush, rgba(0, 0, 0, 0.10));
  --ControlExampleDisplayBrush: var(--SolidBackgroundFillColorBaseBrush, #202020);
  --ContentDialogCommandSpaceBackground: #202020;
  --OverlayCornerRadius: 8px;
  --TeachingTipTransientBackground: var(--AcrylicInAppFillColorDefaultBrush, var(--flyout-bg));
  --text-primary: #ffffff;
  --text-secondary: #ffffffc5;
  --text-tertiary: #ffffff87;
  --text-disabled: #ffffff5d;

  --ctrl-fill-default: rgba(255, 255, 255, 0.0605);
  --ctrl-fill-secondary: rgba(255, 255, 255, 0.0837);
  --ctrl-fill-tertiary: rgba(255, 255, 255, 0.0326);
  --ctrl-fill-disabled: rgba(255, 255, 255, 0.0419);
  --ctrl-fill-input-active: rgba(30, 30, 30, 0.70);
  --control-fill-color-input-active: var(--ctrl-fill-input-active);
  --control-fill-input-active: var(--ctrl-fill-input-active);

  --ctrl-border-rest: rgba(0, 0, 0, 0.07);
  --ctrl-border: rgba(255, 255, 255, 0.070588);
  --ctrl-border-accent: rgba(255, 255, 255, 0.094118);
  --ctrl-strong-fill: rgba(255, 255, 255, 0.54);
  --ctrl-strong-fill-disabled: rgba(255, 255, 255, 0.25);
  --ctrl-solid-fill: #202020;
  --control-example-display-bg: #202020;
  --accent-border: rgba(0, 0, 0, 0.137255);
  --accent-border-accent: rgba(255, 255, 255, 0.078431);
  --ButtonBorderBrushDefaultTop: var(--ControlStrokeColorSecondaryBrush);
  --ButtonBorderBrushDefaultBottom: var(--ControlStrokeColorDefaultBrush);
  --AccentButtonBorderBrushDefault: var(--ControlStrokeColorOnAccentSecondaryBrush);
  --AccentButtonBorderBrushDefaultBottom: var(--ControlStrokeColorOnAccentDefaultBrush);
  --ctrl-elevation-top: rgba(255, 255, 255, 0.0941);
  --ctrl-elevation-bottom: rgba(255, 255, 255, 0.0706);
  --ctrl-stroke-default: rgba(255, 255, 255, 0.0706);
  --ctrl-strong-stroke: rgba(255, 255, 255, 0.5442);
  --ctrl-strong-stroke-disabled: rgba(255, 255, 255, 0.1581);

  --subtle-secondary: #ffffff0f;
  --subtle-tertiary: #ffffff0a;
  --subtle-fill-color-secondary: var(--subtle-secondary);
  --subtle-fill-color-tertiary: var(--subtle-tertiary);
  --control-stroke-color-default: var(--ctrl-border);

  --card-bg-default: #ffffff0d;
  --card-bg-secondary: #ffffff08;
  --card-bg: var(--card-bg-default);
  --card-stroke: #00000019;
  --stroke-divider: #ffffff15;
  --stroke-surface-flyout: rgba(0, 0, 0, 0.20);
  --flyout-border: rgba(0, 0, 0, 0.20);
  --flyout-bg: rgba(44, 44, 44, 0.86);
  --flyout-background: var(--flyout-bg);
  --AcrylicInAppFillColorDefaultBrush: var(--flyout-bg);
  --ToolTipBackgroundBrush: var(--AcrylicInAppFillColorDefaultBrush);
  --layer-default: rgba(58, 58, 58, 0.30);
  --layer-fill-color-default: var(--layer-default);
  --surface-stroke-color-flyout: var(--stroke-surface-flyout);
  --divider-stroke: var(--stroke-divider);
}

</style>
