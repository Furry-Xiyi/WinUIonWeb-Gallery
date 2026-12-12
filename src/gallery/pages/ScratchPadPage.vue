<template>
  <Page>
    <ScrollViewer class="gallery-page-scroll scratch-pad-scroll" VerticalScrollMode="Auto" VerticalScrollBarVisibility="Auto" HorizontalScrollMode="Disabled" HorizontalScrollBarVisibility="Disabled">
    <StackPanel class="scratch-pad-shell">
      <Grid class="scratch-pad" Margin="0,12,0,0" BorderBrush="{ThemeResource CardStrokeColorDefaultBrush}"
        BorderThickness="1" CornerRadius="{StaticResource OverlayCornerRadius}">
        <Grid.RowDefinitions>
          <RowDefinition Height="*" />
          <RowDefinition Height="*" />
        </Grid.RowDefinitions>
        <ScrollViewer Background="{ThemeResource SolidBackgroundFillColorBaseBrush}"
          HorizontalScrollMode="Auto" HorizontalScrollBarVisibility="Visible" VerticalScrollMode="Auto"
          VerticalScrollBarVisibility="Auto" HorizontalContentAlignment="Stretch" VerticalContentAlignment="Stretch">
          <Grid :key="revision" class="scratch-pad-preview">
            <Preview :view="preview" />
            <TextBlock v-if="!preview" :Text="labels.initial" HorizontalAlignment="Center" VerticalAlignment="Center" TextWrapping="Wrap" />
          </Grid>
        </ScrollViewer>
        <Grid ref="inputPanel" Grid.Row="1" class="scratch-pad-input" @keydown.capture="editorKeyDown" @paste.capture="pasteText" @drop.capture="preventDrop" Padding="12" Background="{ThemeResource ExpanderContentBackground}"
          BorderBrush="{ThemeResource DividerStrokeColorDefaultBrush}" BorderThickness="0,1,0,0" ColumnSpacing="12" RowSpacing="8">
          <Grid.RowDefinitions>
            <RowDefinition Height="*" />
            <RowDefinition Height="Auto" />
          </Grid.RowDefinitions>
          <Grid.ColumnDefinitions>
            <ColumnDefinition Width="*" />
            <ColumnDefinition Width="Auto" MinWidth="168" />
          </Grid.ColumnDefinitions>
          <RichEditBox ref="editor" class="scratch-pad-editor" :AcceptsReturn="true" :IsSpellCheckEnabled="false" :MaxLength="32768"
            FontFamily="Consolas" FontSize="12" TextWrapping="NoWrap" ClipboardCopyFormat="PlainText" AutomationProperties.Name="{x:Bind labels.editor, Mode=OneWay}"
            @TextChanged="onTextChanged" />
          <StackPanel Grid.Column="1" HorizontalAlignment="Stretch" VerticalAlignment="Top" Spacing="8">
            <Button :Content="labels.load" HorizontalAlignment="Stretch" Style="{StaticResource AccentButtonStyle}" @Click="load" />
            <Button :Content="labels.reset" HorizontalAlignment="Stretch" ToolTipService.ToolTip="{x:Bind labels.resetTip, Mode=OneWay}" @Click="confirmReset" />
          </StackPanel>
          <TextBlock Grid.Row="1" Grid.ColumnSpan="2" :Text="status" :Opacity="stale ? 0.5 : 1" TextWrapping="Wrap" aria-live="polite" />
        </Grid>
      </Grid>
    </StackPanel>
    </ScrollViewer>
    <ContentDialog ref="resetDialog" :Title="labels.resetTitle" :PrimaryButtonText="labels.reset"
      :CloseButtonText="labels.cancel" :RequestedTheme="pageTheme" DefaultButton="Primary">
      <TextBlock :Text="labels.resetBody" TextWrapping="Wrap" />
    </ContentDialog>
  </Page>
</template>
<script setup lang="ts">
import { defineComponent, onMounted, ref, shallowRef, watch, type PropType, type VNode } from 'vue'
import { Button, ColumnDefinition, ContentDialog, Grid, Page, RichEditBox, RowDefinition, ScrollViewer, StackPanel, TextBlock } from 'winuionweb'
import { useI18n } from 'winuionweb/runtime'
import { createPageState } from '../../utils/pageState'
import { parseSafeXaml, SafeXamlError } from '../samples/ScratchPad/safeXamlPreview'

const { locale } = useI18n()
const { pageTheme } = createPageState('scratchpad')
const labels = locale === 'zh-CN' ? {
  initial: '单击“加载”以加载下方的内容。', editor: 'XAML 标记编辑框', load: '加载', reset: '重置', cancel: '取消',
  resetTip: '重置为默认的暂存区内容', resetTitle: '确定要重置吗？', resetBody: '重置为默认内容将替换当前编辑内容。确定要重置吗？',
  loaded: '加载成功。', syntax: 'XAML 格式无效。请输入一个完整的根元素。', unsupported: '此预览不支持：',
  limit: 'XAML 已超过预览的大小或复杂度限制。', sample: '这是 TextBlock 示例。', click: '单击我！',
  bind: '注意：暂存区不支持 {x:Bind}。', highlight: '注意：单击“加载”时更新语法着色。'
} : {
  initial: 'Click the Load button to load the content below.', editor: 'XAML markup textbox', load: 'Load', reset: 'Reset', cancel: 'Cancel',
  resetTip: 'Resets to the default scratch pad content', resetTitle: 'Are you sure you want to reset?',
  resetBody: 'Resetting to the default content will replace your current content. Are you sure you want to reset?',
  loaded: 'Load successful.', syntax: 'Invalid XAML. Enter a single complete root element.', unsupported: 'Not supported in this preview: ',
  limit: 'XAML exceeds the size or complexity limits for the preview.', sample: 'This is a sample TextBlock.', click: 'Click me!',
  bind: 'Note: {x:Bind} is not supported in Scratch Pad.', highlight: "Note: Syntax highlighting updates on 'Load'."
}
const defaultXaml = [
  '<StackPanel  BorderThickness="1" BorderBrush="Green" CornerRadius="4" Padding="3">',
  '    <!-- ' + labels.bind + ' -->',
  '    <TextBlock>' + labels.sample + '</TextBlock>',
  '    <Button Content="' + labels.click + '"/>',
  '', '    <!-- ' + labels.highlight + ' -->', '</StackPanel>'
].join('\n')

type TextDocument = {
  GetText(options: string): string
  SetText(options: string, text: string): void
  Selection: { StartPosition: number; EndPosition: number; SetRange(start: number, end: number): void }
  GetRange(start: number, end: number): { CharacterFormat: { ForegroundColor: string } }
}
const editor = shallowRef<{ Document: TextDocument; $el: HTMLElement }>()
const inputPanel = shallowRef<{ $el: HTMLElement }>()
const resetDialog = shallowRef<{ ShowAsync(): Promise<string> }>()
const preview = shallowRef<VNode>()
const revision = ref(0)
const status = ref('')
const stale = ref(false)
let formatting = false
let successful = false
const Preview = defineComponent({
  props: { view: Object as PropType<VNode> },
  setup: props => () => props.view ?? null
})

function tokenColorIndex(token: string) {
  if (token.startsWith('<!--')) return 4
  if (token.startsWith('<')) return 1
  if (token.startsWith('=')) return 3
  if (token.includes('>')) return 0
  return 2
}

function applyFormatting() {
  const editorControl = editor.value
  if (!editorControl) return
  const doc = editorControl.Document
  const code = doc.GetText('None').slice(0, 6000)
  const editSurface = inputPanel.value?.$el?.querySelector<HTMLElement>('[contenteditable]')
  if (!editSurface || !code) return
  const dark = pageTheme.value === 'dark'
  const colors = dark ? ['Gray', 'White', 'LightSkyBlue', 'DodgerBlue', 'LimeGreen', 'White']
    : ['Blue', 'Brown', 'Red', 'Blue', 'Green', 'Black']
  const oldFocus = document.activeElement
  const selection = [doc.Selection.StartPosition, doc.Selection.EndPosition] as const
  const tokens = /<!--[\s\S]*?-->|<\/?[A-Za-z][\w.:-]*|\/?>|\b[\w.:-]+(?=\s*=)|=\s*(?:"[^"]*"|'[^']*')/g
  formatting = true
  try {
    // Apply fixed colors by offset; never turn the input into HTML or RTF.
    editSurface.focus({ preventScroll: true })
    doc.GetRange(0, code.length).CharacterFormat.ForegroundColor = colors[5]
    let count = 0
    for (const match of code.matchAll(tokens)) {
      if (++count > 140) break
      const value = match[0]
      const index = match.index ?? 0
      const color = colors[tokenColorIndex(value)]
      doc.GetRange(index, index + value.length).CharacterFormat.ForegroundColor = color
    }
    doc.Selection.SetRange(...selection)
  } finally {
    if (oldFocus === document.body) editSurface.blur()
    else if (oldFocus instanceof HTMLElement && oldFocus !== editSurface) oldFocus.focus({ preventScroll: true })
    formatting = false
  }
}

function onTextChanged() {
  if (formatting) return
  if (successful) { status.value = ''; successful = false }
  else if (status.value) stale.value = true
}

function load() {
  const code = editor.value?.Document.GetText('None') ?? ''
  stale.value = false
  try {
    preview.value = parseSafeXaml(code)
    revision.value++
    status.value = labels.loaded
    successful = true
  } catch (err) {
    successful = false
    if (err instanceof SafeXamlError && err.reason === 'limit') {
      status.value = labels.limit
    } else if (err instanceof SafeXamlError && err.reason === 'unsupported') {
      status.value = labels.unsupported + err.detail
    } else {
      status.value = labels.syntax
    }
  }
  applyFormatting()
}

function reset() {
  editor.value?.Document.SetText('None', defaultXaml)
  preview.value = undefined
  revision.value++
  status.value = ''
  stale.value = successful = false
  applyFormatting()
}

async function confirmReset() {
  if (await resetDialog.value?.ShowAsync() === 'Primary') reset()
}

function pasteText(event: ClipboardEvent) {
  event.preventDefault()
  event.stopPropagation()
  const doc = editor.value?.Document
  if (!doc) return
  const remaining = Math.max(0, 32768 - doc.GetText('None').length + doc.Selection.EndPosition - doc.Selection.StartPosition)
  document.execCommand('insertText', false, (event.clipboardData?.getData('text/plain') ?? '').slice(0, remaining))
}
function preventDrop(event: DragEvent) { event.preventDefault(); event.stopPropagation() }

function editorKeyDown(event: KeyboardEvent) {
  if (event.isComposing || !(event.target instanceof Element) || !event.target.matches('.win-reb-editor')) return
  if (event.key === 'F5') { event.preventDefault(); event.stopPropagation(); load(); return }
  if (!['Tab', 'Enter'].includes(event.key) || event.altKey || event.metaKey || event.ctrlKey) return
  const doc = editor.value?.Document
  if (!doc) return
  const code = doc.GetText('None')
  const { StartPosition: start, EndPosition: end } = doc.Selection
  const lineStart = code.lastIndexOf('\n', Math.max(-1, start - 1)) + 1
  if (event.key === 'Enter') {
    const indent = /^\s*/.exec(code.slice(lineStart, start))?.[0] ?? ''
    const beforeClose = /^<\//.test(code.slice(end))
    const replacement = '\n' + indent + (beforeClose ? '    \n' + indent : '')
    if (code.length - (end - start) + replacement.length > 32768) return
    event.preventDefault(); event.stopPropagation()
    document.execCommand('insertText', false, replacement)
    if (beforeClose) doc.Selection.SetRange(start + 1 + indent.length + 4, start + 1 + indent.length + 4)
  } else if (end > start + 1) {
    event.preventDefault(); event.stopPropagation()
    const selectedLines = code.slice(lineStart, end)
    const replacement = selectedLines.replace(/^.+/gm, line => event.shiftKey ? line.replace(/^(?: {1,4}|\t)/, '') : '    ' + line)
    if (code.length - selectedLines.length + replacement.length > 32768) return
    doc.Selection.SetRange(lineStart, end)
    document.execCommand('insertText', false, replacement)
    doc.Selection.SetRange(lineStart, lineStart + replacement.length)
  }
}
onMounted(reset)
watch(pageTheme, applyFormatting, { flush: 'post' })
</script>
<style scoped>
.scratch-pad-scroll :deep(.win-scroll-viewer-viewport > .scroll-content) { height: 100%; }
.scratch-pad-shell { padding: 0 36px 36px; height: 100%; min-height: 408px; min-width: 0; }
.scratch-pad { flex: 1; height: 100%; min-height: 360px; overflow: hidden; }
.scratch-pad-preview { min-height: 100%; }
.scratch-pad-editor { min-height: 0; min-width: 0; height: 100%; }
.scratch-pad-editor :deep(.win-reb-editor) { white-space: pre; overflow: auto; }
@media (max-width: 560px) {
  .scratch-pad-shell { padding-inline: 16px; padding-bottom: 16px; min-height: 388px; }
  .scratch-pad-input { column-gap: 8px !important; }
  .scratch-pad-input :deep(.win-button) { min-width: 0; }
}
</style>
