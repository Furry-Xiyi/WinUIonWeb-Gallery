<template>
  <Page>
    <ScrollViewer class="gallery-page-scroll" VerticalScrollBarVisibility="Auto" VerticalScrollMode="Auto">
      <StackPanel class="gallery-item-page clipboard-page">
        <ControlExample :HeaderText="copyTextHeader" :Theme="pageTheme" :Xaml="samples[0].xaml" :CSharp="samples[0].cs">
          <ControlExample.Example>
            <StackPanel VerticalAlignment="Top">
              <StackPanel class="clipboard-button-line" Orientation="Horizontal">
                <Button Margin="0,0,0,10" :Content="tr('Copy Text to the Clipboard','复制文本到剪贴板')" @Click="copyText" />
                <TextBlock Padding="20,5,0,0" role="status" :Text="textStatus" :Visibility="textStatus ? 'Visible' : 'Collapsed'" TextWrapping="Wrap" />
              </StackPanel>
              <RichEditBox ref="textEditor" class="clipboard-editor" Width="800" Height="100" :aria-label="tr('Editor with custom menu','带自定义菜单的编辑器')" @Loaded="initializeEditor" />
            </StackPanel>
          </ControlExample.Example>
        </ControlExample>

        <ControlExample :HeaderText="tr(samples[1].header,'从剪贴板粘贴文本')" :Theme="pageTheme" :Xaml="samples[1].xaml" :CSharp="samples[1].cs">
          <ControlExample.Example>
            <StackPanel VerticalAlignment="Top">
              <Button Margin="0,0,0,10" :Content="tr('Paste Text from the Clipboard','从剪贴板粘贴文本')" @Click="pasteText" />
              <TextBlock Padding="5,5,0,0"><Underline>{{ tr('Clipboard:', '剪贴板：') }}</Underline></TextBlock>
              <TextBlock Padding="5,5,0,0" role="status" :Text="pastedText" TextWrapping="Wrap" />
            </StackPanel>
          </ControlExample.Example>
        </ControlExample>

        <ControlExample :HeaderText="tr(samples[2].header,'复制和粘贴图像')" :Theme="pageTheme" :Xaml="samples[2].xaml" :CSharp="samples[2].cs">
          <ControlExample.Example>
            <StackPanel VerticalAlignment="Top" Spacing="10">
              <Image Width="200" Height="150" HorizontalAlignment="Left" v-bind="{ 'AutomationProperties.Name': tr('Source image to copy','要复制的源图像') }" :Source="rainier" Stretch="UniformToFill" />
              <StackPanel class="clipboard-button-line" Orientation="Horizontal" Spacing="8">
                <Button :Content="tr('Copy Image to Clipboard','复制图像到剪贴板')" @Click="copyImage" />
                <Button :Content="tr('Paste Image from Clipboard','从剪贴板粘贴图像')" @Click="pasteImage" />
              </StackPanel>
              <TextBlock role="status" :Foreground="imageStatus.isError ? '{ThemeResource SystemFillColorCriticalBrush}' : '{ThemeResource SystemFillColorSuccessBrush}'" :Text="imageStatus.text" :Visibility="imageStatus.text ? 'Visible' : 'Collapsed'" TextWrapping="Wrap" />
              <Image v-if="pastedImage" Width="200" Height="150" HorizontalAlignment="Left" v-bind="{ 'AutomationProperties.Name': tr('Pasted image from clipboard','从剪贴板粘贴的图像') }" :Source="pastedImage" Stretch="UniformToFill" />
            </StackPanel>
          </ControlExample.Example>
        </ControlExample>

        <ControlExample :HeaderText="tr(samples[3].header,'复制和粘贴文件')" :Theme="pageTheme" :Xaml="samples[3].xaml" :CSharp="samples[3].cs">
          <ControlExample.Example>
            <StackPanel VerticalAlignment="Top" Spacing="10" @paste="onFilePaste">
              <StackPanel class="clipboard-button-line" Orientation="Horizontal" Spacing="8">
                <Button :Content="tr('Copy Files to Clipboard','复制文件到剪贴板')" @Click="copyFiles" />
                <Button :Content="tr('Paste Files from Clipboard','从剪贴板粘贴文件')" @Click="armFilePaste" />
              </StackPanel>
              <TextBlock role="status" :Text="filesStatus" TextWrapping="Wrap" />
            </StackPanel>
          </ControlExample.Example>
        </ControlExample>

        <ControlExample :HeaderText="tr(samples[4].header,'剪贴板历史记录和跨设备同步')" :Theme="pageTheme" :Xaml="samples[4].xaml" :CSharp="samples[4].cs">
          <ControlExample.Example>
            <StackPanel VerticalAlignment="Top" Spacing="10">
              <TextBox :Text="optionsText" @update:Text="optionsText = $event" Width="400" MaxWidth="100%" HorizontalAlignment="Left" :aria-label="tr('Text to copy with options','要按选项复制的文本')" :PlaceholderText="tr('Enter text to copy with options','输入要按选项复制的文本')" />
              <StackPanel class="clipboard-button-line" Orientation="Horizontal" Spacing="16">
                <ToggleSwitch :Header="tr('Allow in History','允许加入历史记录')" :IsOn="true" IsEnabled="False" />
                <ToggleSwitch :Header="tr('Allow Roaming','允许跨设备同步')" :IsOn="true" IsEnabled="False" />
              </StackPanel>
              <Button :Content="tr('Copy with Options','按选项复制')" @Click="showOptionsLimitation" />
              <TextBlock role="status" :Text="optionsStatus" TextWrapping="Wrap" />
              <StackPanel class="clipboard-button-line" Orientation="Horizontal" Spacing="16">
                <TextBlock :Text="tr('Clipboard history: not available to websites','剪贴板历史记录：网页无法访问')" TextWrapping="Wrap" />
                <TextBlock :Text="tr('Clipboard roaming: not available to websites','跨设备剪贴板：网页无法访问')" TextWrapping="Wrap" />
              </StackPanel>
            </StackPanel>
          </ControlExample.Example>
        </ControlExample>

        <ControlExample :HeaderText="tr(samples[5].header,'其他剪贴板操作')" :Theme="pageTheme" :Xaml="samples[5].xaml" :CSharp="samples[5].cs">
          <ControlExample.Example>
            <StackPanel VerticalAlignment="Top" Spacing="10">
              <StackPanel class="clipboard-button-line" Orientation="Horizontal" Spacing="8">
                <Button :Content="tr('Show Clipboard Formats','查看剪贴板格式')" @Click="showFormats" />
                <Button :Content="tr('Clear Clipboard','清空剪贴板')" @Click="clearClipboard" />
              </StackPanel>
              <ToggleSwitch :Header="tr('Monitor ContentChanged','监视剪贴板内容变化')" :IsOn="monitoring" :IsEnabled="canMonitor" @update:IsOn="monitorContentChanged" />
              <TextBlock role="status" :Text="otherStatus" TextWrapping="Wrap" />
            </StackPanel>
          </ControlExample.Example>
        </ControlExample>
      </StackPanel>
    </ScrollViewer>
  </Page>
</template>

<script setup lang="ts">
import { onBeforeUnmount, ref } from 'vue'
import { Clipboard, DataPackage, getClipboardFormats, getClipboardPasteFiles, supportsClipboardChange, subscribeClipboardChange } from 'winuionweb/system'
import { Button } from 'winuionweb'
import ControlExample from '../../components/ControlExample.vue'
import { Image } from 'winuionweb'
import { Page } from 'winuionweb'
import { RichEditBox } from 'winuionweb'
import { ScrollViewer } from 'winuionweb'
import { StackPanel } from 'winuionweb'
import { TextBlock } from 'winuionweb'
import { TextBox } from 'winuionweb'
import { ToggleSwitch } from 'winuionweb'
import { Underline } from 'winuionweb/runtime'
import { useI18n } from 'winuionweb/runtime'
import { createPageState } from '../../utils/pageState'
import copySample from '../samples/Clipboard/CopyTextClipboard.txt?raw'
import pasteSample from '../samples/Clipboard/PasteTextClipboard.txt?raw'
import imageSample from '../samples/Clipboard/ClipboardCopyPasteImage.txt?raw'
import filesSample from '../samples/Clipboard/ClipboardCopyPasteFiles.txt?raw'
import optionsSample from '../samples/Clipboard/ClipboardHistoryRoamingOptions.txt?raw'
import otherSample from '../samples/Clipboard/OtherClipboardOperations.txt?raw'
import rainier from '../samples/Clipboard/rainier.jpg'

const { locale } = useI18n()
const tr = (en: string, zh: string) => locale === 'zh-CN' ? zh : en
const { pageTheme } = createPageState('clipboard')
function part(sample: string, label: string) {
  return sample.split('--- ' + label)[1]?.split(/\r?\n--- /)[0].trim() ?? ''
}
const samples = [copySample, pasteSample, imageSample, filesSample, optionsSample, otherSample].map(sample => ({
  header: part(sample, 'header'), xaml: part(sample, 'xaml'), cs: part(sample, 'c#')
}))
const copyTextHeader = tr(samples[0].header, '复制文本到剪贴板')
const textEditor = ref<{ Document: { GetText: (options: string) => string; SetText: (options: string, text: string) => void } } | null>(null)
function initializeEditor(sender?: unknown) {
  const editor = sender as typeof textEditor.value
  editor?.Document.SetText('None', tr('This text will be copied to the clipboard.', '以下文本将复制到剪贴板。'))
}
const textStatus = ref('')
const pastedText = ref(tr('Click the button!', '请点击按钮！'))
const imageStatus = ref({ text: '', isError: false })
const pastedImage = ref('')
const filePasteArmed = ref(false)
const filesStatus = ref('')
const optionsText = ref(tr('Text with clipboard options', '带剪贴板选项的文本'))
const optionsStatus = ref('')
const canMonitor = supportsClipboardChange()
const monitoring = ref(false)
const otherStatus = ref(canMonitor ? '' : tr('This browser cannot monitor clipboard changes.', '此浏览器不支持监视剪贴板变化。'))
const clipboardFailure = () => tr('Clipboard access was denied or is not supported by this browser.', '剪贴板访问被拒绝，或浏览器不支持此操作。')
let textTimer: ReturnType<typeof setTimeout> | undefined
let disposed = false
let stopClipboardMonitor: (() => void) | undefined

async function copyText() {
  if (!textEditor.value) return
  clearTimeout(textTimer)
  try {
    const content = new DataPackage()
    content.SetText(textEditor.value.Document.GetText('None'))
    await Clipboard.SetContent(content)
    if (disposed) return
    textStatus.value = tr('Text copied to clipboard!', '文本已复制到剪贴板！')
    textTimer = setTimeout(() => { textStatus.value = '' }, 2000)
  } catch { if (!disposed) textStatus.value = clipboardFailure() }
}

async function pasteText() {
  try { pastedText.value = await Clipboard.GetContent().GetTextAsync() }
  catch { pastedText.value = clipboardFailure() }
}

async function makePng() {
  const response = await fetch(rainier)
  if (!response.ok) throw new Error('Image unavailable')
  const image = await createImageBitmap(await response.blob())
  const canvas = document.createElement('canvas')
  canvas.width = image.width
  canvas.height = image.height
  try {
    const ctx = canvas.getContext('2d')
    if (!ctx) throw new Error('Image encoder unavailable')
    ctx.drawImage(image, 0, 0)
    return await new Promise<Blob>((resolve, reject) => canvas.toBlob(blob => blob ? resolve(blob) : reject(new Error('Image conversion failed')), 'image/png'))
  } finally { image.close() }
}
async function copyImage() {
  try {
    // Pass the conversion as a promise so the write begins during the button gesture.
    const content = new DataPackage()
    content.SetBitmap(makePng())
    await Clipboard.SetContent(content)
    imageStatus.value = { text: tr('Image copied to clipboard.', '图像已复制到剪贴板。'), isError: false }
  } catch { imageStatus.value = { text: clipboardFailure(), isError: true } }
}
function clearPastedImage() {
  if (pastedImage.value) URL.revokeObjectURL(pastedImage.value)
  pastedImage.value = ''
}
async function pasteImage() {
  try {
    const image = await Clipboard.GetContent().GetBitmapAsync()
    if (image) {
      if (disposed) return
      clearPastedImage()
      pastedImage.value = URL.createObjectURL(image)
      imageStatus.value = { text: tr('Image pasted from clipboard.', '已从剪贴板粘贴图像。'), isError: false }
      return
    }
    clearPastedImage()
    imageStatus.value = { text: tr('Bitmap format is not available in the clipboard.', '剪贴板中没有可读取的位图。'), isError: true }
  } catch { imageStatus.value = { text: clipboardFailure(), isError: true } }
}

function copyFiles() {
  filePasteArmed.value = false
  filesStatus.value = tr('Websites cannot write Windows file lists to the clipboard.', '网页不能把 Windows 文件列表写入剪贴板。')
}
function armFilePaste() {
  filePasteArmed.value = true
  filesStatus.value = tr('Press Ctrl+V or Cmd+V here. Only files exposed by the browser are shown.', '请在此处按 Ctrl+V 或 Cmd+V。仅显示由浏览器提供的文件。')
}
function onFilePaste(event: ClipboardEvent) {
  if (!filePasteArmed.value) return
  const files = getClipboardPasteFiles(event)
  if (!files.length) {
    filesStatus.value = tr('No files were exposed by the browser.', '浏览器未提供可读取的文件。')
    return
  }
  filePasteArmed.value = false
  event.preventDefault()
  filesStatus.value = tr('File(s) on clipboard', '剪贴板上的文件') + ' (' + files.length + '):\n' + files.map(file => ' • ' + file.name).join('\n')
}
function showOptionsLimitation() {
  optionsStatus.value = optionsText.value
    ? tr('Websites cannot control clipboard history or roaming. Nothing was copied.', '网页无法控制剪贴板历史记录或跨设备同步，未复制文本。')
    : tr('Please enter text to copy.', '请输入要复制的文本。')
}
function displayFormats(types: readonly string[]) {
  return types.length ? tr('Available formats on the clipboard:', '剪贴板可用格式：') + '\n' + types.map(type => ' • ' + type).join('\n')
    : tr('The clipboard is empty.', '剪贴板为空。')
}
async function showFormats() {
  try { otherStatus.value = displayFormats(await getClipboardFormats()) }
  catch { otherStatus.value = clipboardFailure() }
}
async function clearClipboard() {
  try {
    await Clipboard.Clear()
    otherStatus.value = tr('Current clipboard content was replaced with empty text. History was not changed.', '当前剪贴板已替换为纯空文本，历史记录未改动。')
  } catch { otherStatus.value = clipboardFailure() }
}
function onClipboardChange(types?: readonly string[]) {
  // No clipboard reads, clipboard logging or polling in the background.
  otherStatus.value = tr('Clipboard content changed!', '剪贴板内容已变化！') + (types ? '\n' + displayFormats(types) : '')
}
function monitorContentChanged(value: boolean) {
  if (!canMonitor) return
  monitoring.value = value
  stopClipboardMonitor?.()
  stopClipboardMonitor = value ? subscribeClipboardChange(onClipboardChange) : undefined
  otherStatus.value = value ? tr('Monitoring clipboard changes…', '正在监视剪贴板变化…')
    : tr('Stopped monitoring clipboard changes.', '已停止监视剪贴板变化。')
}
onBeforeUnmount(() => {
  disposed = true
  clearTimeout(textTimer)
  clearPastedImage()
  stopClipboardMonitor?.()
})
</script>

<style scoped>
.clipboard-page { min-width: 0; }
.clipboard-page :deep(.clipboard-editor) { max-width: 100%; }
.clipboard-page :deep(.clipboard-button-line) { flex-wrap: wrap; }
.clipboard-page :deep([role="status"]) { white-space: pre-wrap; }
</style>

