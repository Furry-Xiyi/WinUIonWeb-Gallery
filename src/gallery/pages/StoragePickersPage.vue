<template>
  <ScrollViewer class="gallery-page-scroll" VerticalScrollBarVisibility="Auto" VerticalScrollMode="Auto">
    <StackPanel class="gallery-item-page storage-pickers-page">
      <InfoBar IsClosable="False" IsOpen="True" Margin="0,8,0,0">
        <RichTextBlock Margin="0,12,12,12" IsTextSelectionEnabled="False">
          <Paragraph><Run :Text="labels.notice1" /><Run FontWeight="SemiBold" :Text="labels.noticeBold" /><Run :Text="labels.notice2" />
            <Run FontWeight="SemiBold" FontFamily="Consolas" Text="SuggestedStartLocation" /><Run :Text="labels.and" />
            <Run FontWeight="SemiBold" FontFamily="Consolas" Text="ViewMode" /><Run :Text="labels.notice3" />
            <Run FontWeight="SemiBold" :Text="labels.first" /><Run :Text="labels.notice4" /></Paragraph>
          <Paragraph Margin="0,8,0,0"><Run :Text="labels.browserNotice" /></Paragraph>
        </RichTextBlock>
      </InfoBar>
      <ControlExample v-for="kind in openKinds" :key="kind" :SampleDefinition="samples[kind].path" :HeaderText="labels[kind]"
        :Theme="pageTheme" :Xaml="samples[kind].xaml" :CSharp="samples[kind].csharp" :Substitutions="substitutions(kind)">
        <ControlExample.Example>
          <StackPanel Spacing="8">
            <Button :Content="labels[kind === 'single' ? 'pickSingle' : 'pickMultiple']" :IsEnabled="!busy[kind]" @Click="pickFiles(kind)" />
            <TextBlock :Text="status[kind] || labels[kind === 'single' ? 'noFile' : 'noFiles']" TextWrapping="Wrap" aria-live="polite" />
          </StackPanel>
        </ControlExample.Example>
        <ControlExample.Options>
          <StackPanel Spacing="8">
            <ComboBox :Header="labels.fileType" Width="200" :ItemsSource="fileTypes" :SelectedIndex="config[kind].type" @SelectionChanged="(s: { SelectedIndex: number }) => config[kind].type = s.SelectedIndex" />
            <TextBox :Header="labels.commit" :PlaceholderText="labels.open" v-model:Text="config[kind].commit" />
            <ComboBox :Header="labels.location" Width="200" :ItemsSource="locations" :SelectedIndex="config[kind].location" @SelectionChanged="(s: { SelectedIndex: number }) => config[kind].location = s.SelectedIndex" />
            <ComboBox :Header="labels.view" Width="200" :ItemsSource="views" :SelectedIndex="config[kind].view" @SelectionChanged="(s: { SelectedIndex: number }) => config[kind].view = s.SelectedIndex" />
          </StackPanel>
        </ControlExample.Options>
      </ControlExample>
      <ControlExample :SampleDefinition="samples.save.path" :HeaderText="labels.save" :Theme="pageTheme"
        :Xaml="samples.save.xaml" :CSharp="samples.save.csharp" :Substitutions="substitutions('save')">
        <ControlExample.Example>
          <StackPanel Spacing="8">
            <TextBox class="storage-file-content" :Header="labels.content" TextWrapping="Wrap" AcceptsReturn="True" Width="500"
              Height="200" v-model:Text="content" IsSpellCheckEnabled="False" HorizontalAlignment="Left" />
            <Button :Content="labels.saveFile" :IsEnabled="!busy.save" @Click="saveFile" />
            <TextBlock :Text="status.save || labels.noSaved" TextWrapping="Wrap" aria-live="polite" />
          </StackPanel>
        </ControlExample.Example>
        <ControlExample.Options>
          <StackPanel Spacing="8">
            <TextBlock :Text="labels.fileTypes" />
            <CheckBox v-for="(key, i) in saveTypeKeys" :key="key" :Content="labels[key]" v-model:IsChecked="saveTypes[i]" />
            <ComboBox :Header="labels.extension" Width="200" :ItemsSource="extensions" :SelectedIndex="extension" @SelectionChanged="(s: { SelectedIndex: number }) => extension = s.SelectedIndex" />
            <TextBox :Header="labels.fileName" v-model:Text="suggestedName" />
            <TextBox :Header="labels.commit" :PlaceholderText="labels.savePlaceholder" v-model:Text="config.save.commit" />
            <ComboBox :Header="labels.location" Width="200" :ItemsSource="locations" :SelectedIndex="config.save.location" @SelectionChanged="(s: { SelectedIndex: number }) => config.save.location = s.SelectedIndex" />
            <Grid>
              <Grid.ColumnDefinitions><ColumnDefinition Width="*" /><ColumnDefinition Width="Auto" /></Grid.ColumnDefinitions>
              <TextBox :Header="labels.suggestedFolder" Width="148" :PlaceholderText="labels.optional" :Text="suggestedFolder"
                IsReadOnly="True" Foreground="{ThemeResource AccentTextFillColorPrimaryBrush}" />
              <Button Grid.Column="1" Margin="8,0,0,0" VerticalAlignment="Bottom" :IsEnabled="!busy.suggested"
                v-bind="{ 'AutomationProperties.Name': labels.selectFolder, 'ToolTipService.ToolTip': labels.selectFolder }" @Click="pickFolder(true)">
                <FontIcon Glyph="&#xF89A;" FontFamily="Segoe Fluent Icons, Segoe MDL2 Assets, var(--SymbolThemeFontFamily)" />
              </Button>
            </Grid>
            <TextBlock v-if="status.suggested" :Text="status.suggested" TextWrapping="Wrap" aria-live="polite" />
          </StackPanel>
        </ControlExample.Options>
      </ControlExample>
      <ControlExample :SampleDefinition="samples.folder.path" :HeaderText="labels.folder" :Theme="pageTheme"
        :Xaml="samples.folder.xaml" :CSharp="samples.folder.csharp" :Substitutions="substitutions('folder')">
        <ControlExample.Example>
          <StackPanel Spacing="8">
            <Button :Content="labels.pickFolder" :IsEnabled="!busy.folder" @Click="pickFolder(false)" />
            <TextBlock :Text="status.folder || labels.noFolder" TextWrapping="Wrap" aria-live="polite" />
          </StackPanel>
        </ControlExample.Example>
        <ControlExample.Options>
          <StackPanel Spacing="8">
            <TextBox :Header="labels.commit" :PlaceholderText="labels.selectFolder" v-model:Text="config.folder.commit" />
            <ComboBox :Header="labels.location" Width="200" :ItemsSource="locations" :SelectedIndex="config.folder.location" @SelectionChanged="(s: { SelectedIndex: number }) => config.folder.location = s.SelectedIndex" />
            <ComboBox :Header="labels.view" Width="200" :ItemsSource="views" :SelectedIndex="config.folder.view" @SelectionChanged="(s: { SelectedIndex: number }) => config.folder.view = s.SelectedIndex" />
          </StackPanel>
        </ControlExample.Options>
      </ControlExample>
      <ControlExample :SampleDefinition="samples.thumbnail.path" :HeaderText="labels.thumbnail" :Theme="pageTheme"
        :Xaml="samples.thumbnail.xaml" :CSharp="samples.thumbnail.csharp">
        <ControlExample.Example>
          <StackPanel Spacing="8" Orientation="Horizontal" class="storage-thumbnail-example">
            <StackPanel Spacing="8">
              <Button :Content="labels.pickThumbnail" :IsEnabled="!busy.thumbnail" @Click="pickThumbnail" />
              <TextBlock :Text="status.thumbnail || labels.noFile" TextWrapping="Wrap" aria-live="polite" />
            </StackPanel>
            <Border Width="160" Height="160" Background="{ThemeResource SubtleFillColorTertiaryBrush}" CornerRadius="4" HorizontalAlignment="Left">
              <Image :Source="thumbnailSource" Stretch="Uniform" v-bind="{ 'AutomationProperties.Name': labels.thumbnailImage }" />
            </Border>
          </StackPanel>
        </ControlExample.Example>
        <ControlExample.Options>
          <StackPanel Spacing="8">
            <ComboBox :Header="labels.thumbnailMode" Width="200" :ItemsSource="thumbnailModes" :SelectedIndex="thumbnailMode" @SelectionChanged="(s: { SelectedIndex: number }) => thumbnailMode = s.SelectedIndex" />
            <NumberBox :Header="labels.thumbnailSize" v-model:Value="thumbnailSize" Minimum="16" Maximum="1024" SpinButtonPlacementMode="Inline" Width="200" />
          </StackPanel>
        </ControlExample.Options>
      </ControlExample>
    </StackPanel>
  </ScrollViewer>
</template>

<script setup lang="ts">
import { onBeforeUnmount, reactive, ref, shallowRef } from 'vue'
import { Border } from 'winuionweb'
import { Button } from 'winuionweb'
import { CheckBox } from 'winuionweb'
import { ColumnDefinition } from 'winuionweb'
import { ComboBox } from 'winuionweb'
import ControlExample from '../../components/ControlExample.vue'
import { FontIcon } from 'winuionweb'
import { Grid } from 'winuionweb'
import { Image } from 'winuionweb'
import { InfoBar } from 'winuionweb'
import { NumberBox } from 'winuionweb'
import { RichTextBlock } from 'winuionweb'
import { ScrollViewer } from 'winuionweb'
import { StackPanel } from 'winuionweb'
import { TextBlock } from 'winuionweb'
import { TextBox } from 'winuionweb'
import { Paragraph, Run } from 'winuionweb/runtime'
import { useI18n } from 'winuionweb/runtime'
import { createPageState } from '../../utils/pageState'
import en from './storagePickersStrings'
import singleSample from '../samples/StoragePickers/StoragePickersPickSingleFile.txt?raw'
import multipleSample from '../samples/StoragePickers/StoragePickersPickMultipleFiles.txt?raw'
import saveSample from '../samples/StoragePickers/StoragePickersSaveFile.txt?raw'
import folderSample from '../samples/StoragePickers/StoragePickersPickFolder.txt?raw'
import thumbnailSample from '../samples/StoragePickers/StoragePickersFileThumbnail.txt?raw'
import { FileOpenPicker, FolderPicker, PickerLocationId, chooseFiles, saveFileContent, createImageThumbnail, type KnownDirectory } from 'winuionweb/system'

const { locale } = useI18n()
const { labels, locations, views, thumbnailModes } = en(locale === 'zh-CN')
const { pageTheme } = createPageState('storagepickers')
const openKinds = ['single', 'multiple'] as const
type OpenKind = typeof openKinds[number]
type Kind = OpenKind | 'save' | 'folder' | 'thumbnail' | 'suggested'
const sample = (name: string, raw: string) => ({
  path: 'StoragePickers\\' + name + '.txt',
  xaml: raw.match(/^--- xaml\r?\n([\s\S]*?)(?=^--- |(?![\s\S]))/m)?.[1].trim() ?? '',
  csharp: raw.match(/^--- c#\r?\n([\s\S]*?)(?=^--- |(?![\s\S]))/m)?.[1].trim() ?? '',
})
const samples = {
  single: sample('StoragePickersPickSingleFile', singleSample), multiple: sample('StoragePickersPickMultipleFiles', multipleSample),
  save: sample('StoragePickersSaveFile', saveSample), folder: sample('StoragePickersPickFolder', folderSample),
  thumbnail: sample('StoragePickersFileThumbnail', thumbnailSample),
}
const config = reactive({
  single: { type: 0, commit: labels.pickFileCommit, location: 0, view: 0 },
  multiple: { type: 0, commit: labels.pickFilesCommit, location: 0, view: 0 },
  save: { commit: labels.saveFileCommit, location: 0 },
  folder: { commit: labels.pickFolderCommit, location: 0, view: 0 },
})
const fileTypes = [labels.all, labels.txt, labels.images]
const saveTypeKeys = ['txt', 'json', 'xml'] as const
const extensions = ['.txt', '.json', '.xml']
const mimes = ['text/plain', 'application/json', 'application/xml']
const locationIds = ['DocumentsLibrary', 'ComputerFolder', 'Desktop', 'Downloads', 'MusicLibrary', 'PicturesLibrary', 'VideosLibrary', 'Objects3D', 'Unspecified']
const directoryIds: (KnownDirectory | undefined)[] = ['documents', undefined, 'desktop', 'downloads', 'music', 'pictures', 'videos']
const pickerLocations = [PickerLocationId.DocumentsLibrary, PickerLocationId.ComputerFolder, PickerLocationId.Desktop, PickerLocationId.Downloads, PickerLocationId.MusicLibrary, PickerLocationId.PicturesLibrary, PickerLocationId.VideosLibrary]
const saveTypes = ref([false, false, false])
const extension = ref(0)
const suggestedName = ref(labels.newDocument)
const suggestedFolder = ref('')
const suggestedHandle = shallowRef<FileSystemDirectoryHandle>()
const content = ref(labels.hello)
const thumbnailMode = ref(0)
const thumbnailSize = ref(200)
const thumbnailSource = ref('')
const busy = reactive<Partial<Record<Kind, boolean>>>({})
const status = reactive<Partial<Record<Kind, string>>>({})
const csEscape = (value: string) => JSON.stringify(value).slice(1, -1)
function substitutions(kind: OpenKind | 'save' | 'folder') {
  const input = config[kind]
  const data: Record<string, string> = {
    CommitButtonText: csEscape(input.commit),
    SuggestedStartLocation: locationIds[input.location] ?? 'Unspecified',
  }
  if (kind !== 'save') data.ViewMode = config[kind].view === 1 ? 'Thumbnail' : 'List'
  if (kind === 'single' || kind === 'multiple') {
    const ext = config[kind].type === 1 ? ['.txt'] : config[kind].type === 2 ? ['.jpg', '.png'] : []
    data.FileType = ext.map(item => '\n        picker.FileTypeFilter.Add("' + item + '");').join('')
  }
  if (kind === 'save') {
    data.DefaultFileExtension = extensions[extension.value] ?? '.txt'
    data.SuggestedFileName = csEscape(suggestedName.value)
    data.SuggestedFolder = csEscape(suggestedFolder.value)
    for (const [i, key] of ['TxtFileType', 'JsonFileType', 'XmlFileType'].entries()) {
      data[key] = saveTypes.value[i] ? '\n        picker.FileTypeChoices.Add("' + ['Text Files', 'JSON Files', 'XML Files'][i] + '", new List<string>() { "' + extensions[i] + '" });\n' : ''
    }
  }
  return Object.entries(data).map(([Key, Value]) => ({ Key, Value }))
}

async function run(kind: Kind, canceled: string, task: () => Promise<void>) {
  if (busy[kind]) return
  busy[kind] = true
  try { await task() }
  catch (error) {
    status[kind] = error instanceof DOMException && error.name === 'AbortError' ? canceled : labels.failed
  }
  finally { busy[kind] = false }
}

function pickFiles(kind: OpenKind) {
  const multiple = kind === 'multiple'
  const canceled = multiple ? labels.noFilesSelected : labels.noFileSelected
  return run(kind, canceled, async () => {
    const { type, location } = config[kind]
    const picker = new FileOpenPicker()
    picker.SettingsIdentifier = 'gallery-' + kind
    picker.SuggestedStartLocation = pickerLocations[location] ?? PickerLocationId.Unspecified
    if (type === 1) picker.FileTypeChoices.set(labels.txt, ['.txt'])
    else if (type === 2) picker.FileTypeChoices.set(labels.images, ['.jpg', '.png'])
    const result = multiple ? await picker.PickMultipleFilesAsync() : [await picker.PickSingleFileAsync()].filter(file => file !== null)
    status[kind] = result.length ? result.map(file => (multiple ? '- ' : '') + labels.picked + file.Name).join('\n') : canceled
  })
}

function pickFolder(suggested: boolean) {
  const kind = suggested ? 'suggested' : 'folder'
  return run(kind, labels.noFolderSelected, async () => {
    const picker = new FolderPicker()
    picker.SettingsIdentifier = 'gallery-folder'
    if (!suggested) picker.SuggestedStartLocation = pickerLocations[config.folder.location] ?? PickerLocationId.Unspecified
    const result = await picker.PickSingleFolderAsync()
    if (!result) { status[kind] = labels.noFolderSelected; return }
    if (suggested) {
      suggestedFolder.value = result.Name
      suggestedHandle.value = result.Handle
      status.suggested = labels.folderSelected + result.Name
    } else status.folder = labels.picked + result.Name
  })
}

function saveFile() {
  return run('save', labels.canceled, async () => {
    const selectedExtension = extensions[extension.value] ?? '.txt'
    const name = (suggestedName.value.trim() || labels.newDocument).replace(/[\\/:*?"<>|]/g, '_')
    const fileName = name.toLowerCase().endsWith(selectedExtension) ? name : name + selectedExtension
    const types = mimes.flatMap((mime, i) => saveTypes.value[i] ? [{ description: labels[saveTypeKeys[i]], accept: { [mime]: [extensions[i]] } }] : [])
    const result = await saveFileContent({ id: 'gallery-save', suggestedName: fileName, types, startIn: suggestedHandle.value ?? directoryIds[config.save.location] }, content.value, mimes[extension.value] ?? mimes[0])
    status.save = (result.downloaded ? labels.download : labels.saved) + result.name
  })
}

let active = true
onBeforeUnmount(() => { active = false; if (thumbnailSource.value) URL.revokeObjectURL(thumbnailSource.value) })
function pickThumbnail() {
  if (busy.thumbnail) return
  if (thumbnailSource.value) URL.revokeObjectURL(thumbnailSource.value)
  thumbnailSource.value = ''
  const size = Number.isFinite(thumbnailSize.value) ? Math.max(16, Math.min(1024, Math.round(thumbnailSize.value))) : 200
  const mode = thumbnailModes[thumbnailMode.value] ?? thumbnailModes[0]
  return run('thumbnail', labels.noFileSelected, async () => {
    const [picked] = await chooseFiles({ id: 'gallery-thumbnail' }, true)
    if (!picked?.file) { status.thumbnail = labels.noFileSelected; return }
    const file = picked.file
    if (!file.type.startsWith('image/')) { status.thumbnail = labels.noThumbnail; return }
    const thumbnail = await createImageThumbnail(file, size)
    if (!active) return
    if (!thumbnail) { status.thumbnail = labels.noThumbnail; return }
    thumbnailSource.value = URL.createObjectURL(thumbnail.blob)
    status.thumbnail = labels.file + file.name + '\n' + labels.mode + mode + '\n' + labels.requested + size + '\n' + labels.returned + thumbnail.width + ' × ' + thumbnail.height
  })
}
</script>

<style scoped>
.storage-pickers-page :deep(.storage-file-content) { max-width: 100%; }
.storage-pickers-page :deep(.storage-thumbnail-example) { flex-wrap: wrap; }
.storage-pickers-page :deep(.win-text-block[aria-live]) { white-space: pre-wrap; overflow-wrap: anywhere; }
</style>

