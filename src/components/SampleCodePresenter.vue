<template>
  <pre ref="surface" class="win-sample-code code-block" :class="{ 'is-inline': sampleType === 'Inline' }"
    :data-code-theme="theme" :tabindex="sampleType === 'Inline' ? undefined : 0"
    @mousedown="preserveRightClickSelection" @contextmenu="openContextMenu" @keydown="onKeyDown"><code ref="codeElement"><span v-for="(token, index) in tokens" :key="index" :data-syntax="token.scope || undefined">{{ token.text }}</span></code>
  <MenuFlyout v-if="sampleType !== 'Inline'" ref="contextMenu" @Opened="restoreMenuSelection">
    <MenuFlyoutItem :Text="t('text.copy')" :IsEnabled="Boolean(selectedText)" KeyboardAcceleratorTextOverride="Ctrl+C" @Click="copySelection">
      <MenuFlyoutItem.Icon><FontIcon Glyph="&#xE8C8;" /></MenuFlyoutItem.Icon>
    </MenuFlyoutItem>
    <MenuFlyoutItem :Text="t('text.select-all')" :IsEnabled="Boolean(code)" KeyboardAcceleratorTextOverride="Ctrl+A" @Click="selectAll">
      <MenuFlyoutItem.Icon><FontIcon Glyph="&#xE8B3;" /></MenuFlyoutItem.Icon>
    </MenuFlyoutItem>
  </MenuFlyout>
  </pre>
</template>
<script setup lang="ts">
import { writeClipboardText } from 'winuionweb/system'
import { computed, getCurrentInstance, inject, nextTick, ref, unref } from 'vue';
import { contextRequestPoint, useI18n } from 'winuionweb/runtime';
import { MenuFlyout } from 'winuionweb';
import { MenuFlyoutItem } from 'winuionweb/runtime';
import { FontIcon } from 'winuionweb';
import { resolveXamlValue } from 'winuionweb/runtime';
import { xamlThemeKey } from 'winuionweb/runtime';
import { tokenizeSampleCode } from './sampleCodeSyntax';
const props = defineProps({ Code: { type: String, default: '' }, SampleType: { type: String, default: 'XAML' } });
const instance = getCurrentInstance();
const code = computed(() => String(resolveXamlValue(props.Code,instance) ?? ''));
const sampleType = computed(() => String(resolveXamlValue(props.SampleType, instance) ?? 'XAML'));
const inheritedTheme = inject(xamlThemeKey, null);
const theme = computed(() => unref(inheritedTheme) ?? undefined);
const tokens = computed(() => tokenizeSampleCode(code.value, sampleType.value));
const { t } = useI18n();
const surface = ref<HTMLElement | null>(null);
const codeElement = ref<HTMLElement | null>(null);
const contextMenu = ref<{ ShowAt: (target: HTMLElement, options: { ContextPoint: { X: number; Y: number } }) => unknown } | null>(null);
const selectedText = ref('');
let menuRange: Range | null = null;
const selectionWithinCode = () => {
  const content = codeElement.value;
  const selection = content?.ownerDocument.getSelection();
  return selection && !selection.isCollapsed && content?.contains(selection.anchorNode) && content.contains(selection.focusNode) ? selection : null;
};
const preserveRightClickSelection = (event: MouseEvent) => {
  // The browser can move the selection before the contextmenu event fires.
  if (event.button === 2 && sampleType.value !== 'Inline' && selectionWithinCode()) event.preventDefault();
};
const restoreMenuSelection = () => {
  const content = codeElement.value;
  const selection = content?.ownerDocument.getSelection();
  if (!menuRange || !selection || !content?.contains(menuRange.commonAncestorContainer) || selectionWithinCode()) return;
  selection.removeAllRanges();
  selection.addRange(menuRange);
};
const openContextMenu = async (event: MouseEvent) => {
  const target = surface.value;
  if (!target || sampleType.value === 'Inline') return;
  event.preventDefault();
  const selection = selectionWithinCode();
  menuRange = selection?.getRangeAt(0).cloneRange() ?? null;
  selectedText.value = selection?.toString() ?? '';
  const point = contextRequestPoint(event, target);
  target.focus({ preventScroll: true });
  await nextTick();
  contextMenu.value?.ShowAt(target, { ContextPoint: point });
};
const copySelection = async () => {
  if (!selectedText.value) return;
  try { await writeClipboardText(selectedText.value); } catch { /* Clipboard permission may be denied. */ }
};
const selectAll = () => {
  const content = codeElement.value;
  const selection = content?.ownerDocument.getSelection();
  if (!content || !selection || !code.value) return;
  const range = content.ownerDocument.createRange();
  range.selectNodeContents(content);
  selection.removeAllRanges();
  selection.addRange(range);
};
const onKeyDown = (event: KeyboardEvent) => {
  if (sampleType.value === 'Inline' || !(event.ctrlKey || event.metaKey) || event.altKey || event.key.toLowerCase() !== 'a') return;
  event.preventDefault();
  selectAll();
};
</script>
<style scoped>
.win-sample-code {
  margin: 0;
  white-space: pre;
  font: 14px/normal Consolas, "Cascadia Code", monospace;
  color: var(--TextFillColorPrimaryBrush);
  tab-size: 2;
  user-select: text;
  -webkit-user-select: text;
  --sample-code-xmlName: #a31515;
  --sample-code-xmlAttribute: #ff0000;
  --sample-code-xmlAttributeQuotes: #000000;
  --sample-code-xmlAttributeValue: #0000ff;
  --sample-code-xmlDelimiter: #0000ff;
  --sample-code-htmlComment: #008000;
  --sample-code-xmlCDataSection: #808080;
  --sample-code-keyword: #0000ff;
  --sample-code-string: #a31515;
  --sample-code-comment: #008000;
  --sample-code-xmlDocTag: #808080;
  --sample-code-xmlDocComment: #008000;
  --sample-code-number: inherit;
}
.win-sample-code code,
.win-sample-code span {
  user-select: text;
  -webkit-user-select: text;
}
.win-sample-code > code { font: inherit; }
@media (hover: none) and (pointer: coarse) {
  /* Keep wide code lines from triggering mobile text inflation. */
  .win-sample-code {
    -webkit-text-size-adjust: 100%;
    text-size-adjust: 100%;
  }
}
.win-sample-code::selection, .win-sample-code *::selection {
  background-color: var(--TextControlSelectionHighlightColor, Highlight);
  color: var(--TextOnAccentFillColorSelectedTextBrush, HighlightText);
}
@media (forced-colors: active) {
  .win-sample-code::selection, .win-sample-code *::selection { background-color: Highlight; color: HighlightText; }
}
/* ColorCode DefaultDark plus SampleCodePresenter's Gallery XML overrides. */
.win-sample-code[data-code-theme="dark"],
:global(html.theme-dark .win-sample-code:not([data-code-theme])) {
  --sample-code-xmlName: #5f82e8;
  --sample-code-xmlAttribute: #87cefa;
  --sample-code-xmlAttributeQuotes: #ffa07a;
  --sample-code-xmlAttributeValue: #ffa07a;
  --sample-code-xmlDelimiter: #808080;
  --sample-code-htmlComment: #6b8e23;
  --sample-code-xmlCDataSection: #c0d088;
  --sample-code-keyword: #569cd6;
  --sample-code-string: #d69d85;
  --sample-code-comment: #57a64a;
  --sample-code-xmlDocTag: #608b4e;
  --sample-code-xmlDocComment: #608b4e;
  --sample-code-number: #b5cea8;
}
[data-syntax="xmlName"] { color: var(--sample-code-xmlName); }
[data-syntax="xmlAttribute"] { color: var(--sample-code-xmlAttribute); }
[data-syntax="xmlAttributeQuotes"] { color: var(--sample-code-xmlAttributeQuotes); }
[data-syntax="xmlAttributeValue"] { color: var(--sample-code-xmlAttributeValue); }
[data-syntax="xmlDelimiter"] { color: var(--sample-code-xmlDelimiter); }
[data-syntax="htmlComment"] { color: var(--sample-code-htmlComment); }
[data-syntax="xmlCDataSection"] { color: var(--sample-code-xmlCDataSection); }
[data-syntax="keyword"], [data-syntax="preprocessorKeyword"] { color: var(--sample-code-keyword); }
[data-syntax="string"], [data-syntax="stringCSharpVerbatim"] { color: var(--sample-code-string); }
[data-syntax="comment"] { color: var(--sample-code-comment); }
[data-syntax="xmlDocTag"] { color: var(--sample-code-xmlDocTag); }
[data-syntax="xmlDocComment"] { color: var(--sample-code-xmlDocComment); }
[data-syntax="number"] { color: var(--sample-code-number); }
.is-inline { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
</style>
