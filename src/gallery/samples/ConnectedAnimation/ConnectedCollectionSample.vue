<template>
  <Grid ref="container" class="connected-collection" :class="'connected-' + Kind" :Height="Kind === 'Card' ? cardHeight : '100%'">
    <ListView v-if="Kind === 'List'" class="connected-collection-source" :class="{ 'is-covered': selected }" :inert="Boolean(selected)" :aria-hidden="Boolean(selected)" :ItemsSource="eightItems" IsItemClickEnabled="True" SelectionMode="None" @ItemClick="itemClicked">
      <ListView.ItemTemplate>
        <DataTemplate>
          <Grid Margin="0,12" AutomationProperties.Name="{x:Bind Title}">
            <Grid.ColumnDefinitions>
              <ColumnDefinition Width="Auto" />
              <ColumnDefinition Width="*" />
            </Grid.ColumnDefinitions>
            <Image class="connected-source-visual" Width="150" Height="100" MaxHeight="100" Source="{x:Bind ImageLocation}" Stretch="Fill" />
            <StackPanel Grid.Column="1" Margin="12,0,0,0">
              <TextBlock Margin="0,0,0,6" Style="{ThemeResource SubtitleTextBlockStyle}" Text="{x:Bind Title}" />
              <StackPanel Orientation="Horizontal" Spacing="6">
                <TextBlock FontWeight="Bold" Style="{ThemeResource CaptionTextBlockStyle}" :Text="labels.views" />
                <TextBlock Style="{ThemeResource CaptionTextBlockStyle}" Text="{x:Bind Views}" />
                <TextBlock FontWeight="Bold" Style="{ThemeResource CaptionTextBlockStyle}" :Text="labels.likes" />
                <TextBlock Style="{ThemeResource CaptionTextBlockStyle}" Text="{x:Bind Likes}" />
              </StackPanel>
              <TextBlock Margin="0,8,0,0" MaxWidth="500" MaxHeight="40" MaxLines="2" FontStyle="Italic" Style="{ThemeResource BodyTextBlockStyle}"
                Text="{x:Bind Description}" TextTrimming="CharacterEllipsis" TextWrapping="Wrap" />
            </StackPanel>
          </Grid>
        </DataTemplate>
      </ListView.ItemTemplate>
    </ListView>
    <GridView v-else-if="Kind === 'Card'" MaxWidth="1400" HorizontalAlignment="Center" IsItemClickEnabled="True"
      SelectionMode="None" :ItemsSource="eightItems" @ItemClick="itemClicked">
      <GridView.ItemTemplate>
        <DataTemplate>
          <Grid class="connected-source-visual connected-card-preview" Width="150" Height="110" CornerRadius="4"
            AutomationProperties.Name="{x:Bind Title}">
            <Image Source="{x:Bind ImageLocation}" Stretch="UniformToFill" />
            <Border Padding="8,4" VerticalAlignment="Bottom" :Background="galleryAcrylicEnabled ? '{ThemeResource AcrylicBackgroundFillColorBaseBrush}' : '{ThemeResource SolidBackgroundFillColorBaseBrush}'">
              <TextBlock Style="{ThemeResource CaptionTextBlockStyle}" Text="{x:Bind Title}" />
            </Border>
          </Grid>
        </DataTemplate>
      </GridView.ItemTemplate>
    </GridView>
    <ScrollViewer v-else class="connected-collection-source" :class="{ 'is-covered': selected }" :inert="Boolean(selected)" :aria-hidden="Boolean(selected)" VerticalScrollMode="Auto" VerticalScrollBarVisibility="Auto">
      <ItemsRepeater ref="repeater" XYFocusKeyboardNavigation="Enabled" :ItemsSource="items" >
        <ItemsRepeater.Layout><UniformGridLayout MinColumnSpacing="8" MinItemHeight="120" MinItemWidth="150" MinRowSpacing="8" /></ItemsRepeater.Layout>
        <ItemsRepeater.ItemTemplate>
          <DataTemplate>
            <Button class="connected-repeater-item" Style="{StaticResource SubtleButtonStyle}" Padding="0" CornerRadius="4"
              AutomationProperties.Name="{x:Bind Title}" HorizontalAlignment="Stretch" VerticalAlignment="Stretch"
              HorizontalContentAlignment="Stretch" VerticalContentAlignment="Stretch" @Click="repeaterClicked">
              <Grid CornerRadius="4">
                <Image class="connected-source-visual" Source="{x:Bind ImageLocation}" Stretch="UniformToFill" />
                <Border Padding="8,4" VerticalAlignment="Bottom" :Background="galleryAcrylicEnabled ? '{ThemeResource AcrylicBackgroundFillColorBaseBrush}' : '{ThemeResource SolidBackgroundFillColorBaseBrush}'">
                  <TextBlock Style="{ThemeResource CaptionTextBlockStyle}" Text="{x:Bind Title}" />
                </Border>
              </Grid>
            </Button>
          </DataTemplate>
        </ItemsRepeater.ItemTemplate>
      </ItemsRepeater>
    </ScrollViewer>

    <Grid v-if="selected && Kind === 'Card'" Background="{ThemeResource SmokeFillColorDefaultBrush}">
      <Grid ref="destination" class="connected-detail-card" Width="400" Height="320" HorizontalAlignment="Center" VerticalAlignment="Center"
        BorderBrush="{ThemeResource CardStrokeColorDefaultBrush}" BorderThickness="1" CornerRadius="8">
        <Grid.RowDefinitions><RowDefinition Height="*" /><RowDefinition Height="Auto" /></Grid.RowDefinitions>
        <Image :Source="selected.ImageLocation" Stretch="UniformToFill" />
        <Button ref="backButton" Width="36" Height="36" Margin="8" HorizontalAlignment="Right" VerticalAlignment="Top"
          :aria-label="labels.close" v-bind="{ 'ToolTipService.ToolTip': labels.close }" @Click="goBack">
          <FontIcon FontSize="14" Glyph="&#xE711;" />
        </Button>
        <StackPanel Grid.Row="1" Padding="16,12" Background="{ThemeResource CardBackgroundFillColorDefaultBrush}">
          <TextBlock Style="{ThemeResource SubtitleTextBlockStyle}" :Text="selected.Title" />
          <TextBlock Margin="0,4,0,0" Foreground="{ThemeResource TextFillColorSecondaryBrush}" MaxLines="3"
            Style="{ThemeResource BodyTextBlockStyle}" :Text="selected.Description" TextWrapping="Wrap" />
        </StackPanel>
      </Grid>
    </Grid>
    <ScrollViewer v-else-if="selected" VerticalScrollMode="Auto" VerticalScrollBarVisibility="Auto">
      <StackPanel>
        <Button ref="backButton" HorizontalAlignment="Left" :Content="labels.back" @Click="goBack" />
        <Grid ColumnSpacing="0" Margin="20,16,20,20" class="connected-detail-hero">
          <Grid.ColumnDefinitions><ColumnDefinition Width="3*" /><ColumnDefinition Width="2*" /></Grid.ColumnDefinitions>
          <Grid ref="detailPhotoSlot" class="connected-detail-media" MinWidth="0" ColumnDefinitions="*">
            <Image ref="destination" class="connected-detail-image" :MaxWidth="detailPhotoWidth || ''" MaxHeight="400" VerticalAlignment="Top" :Source="selected.ImageLocation" Stretch="Uniform" />
          </Grid>
          <Grid ref="coordinated" class="connected-detail-words" Grid.Column="1" Margin="20,0" VerticalAlignment="Top">
            <StackPanel>
              <TextBlock Margin="0,0,0,10" Style="{ThemeResource SubheaderTextBlockStyle}" :Text="selected.Title" TextWrapping="Wrap" />
              <TextBlock Style="{ThemeResource SubtitleTextBlockStyle}" :Text="labels.views + ' ' + selected.Views" TextWrapping="Wrap" />
              <TextBlock Style="{ThemeResource SubtitleTextBlockStyle}" :Text="labels.likes + ' ' + selected.Likes" TextWrapping="Wrap" />
            </StackPanel>
          </Grid>
        </Grid>
        <TextBlock Margin="10" Style="{ThemeResource SubtitleTextBlockStyle}" :Text="selected.Description" TextWrapping="Wrap" />
      </StackPanel>
    </ScrollViewer>
  </Grid>
</template>

<script setup lang="ts">
import { galleryAcrylicEnabled } from '../../../utils/galleryMaterials'
import { computed, nextTick, onBeforeUnmount, onMounted, ref, shallowRef, useId, watch } from 'vue'
import { Border, Button, ColumnDefinition, FontIcon, Grid, GridView, Image, ItemsRepeater, ListView, RowDefinition, ScrollViewer, StackPanel, TextBlock } from 'winuionweb'
import { ConnectedAnimationService, DataTemplate, DirectConnectedAnimationConfiguration, UniformGridLayout, useI18n, type ConnectedAnimation } from 'winuionweb/runtime'

import { stageConnectedTarget } from '../connectedTarget'

defineOptions({ name:'ConnectedCollectionSample' })
const props = defineProps<{ Kind: 'List' | 'Card' | 'Repeater' }>()
const { locale } = useI18n()
const zh = locale === 'zh-CN'
const labels = zh ? {views:'浏览：',likes:'喜欢：',close:'关闭',back:'返回'} : {views:'Views:',likes:'Likes:',close:'Close',back:'Go Back'}
const files = import.meta.glob('../../../assets/SampleMedia/LandscapeImage*.jpg', { eager:true, query:'?url', import:'default' }) as Record<string,string>
const descriptions = zh ? ['查看这张风景照片的详细信息。选择返回即可回到集合。','这张风景照片展示了图像和相关文字的协调动画。'] :
  ['Explore this landscape photograph. Go back to return to the collection.', 'This landscape photograph demonstrates the image and its coordinated detail panel.']
type DataItem = { Id:number; Title:string; ImageLocation:string; Views:number; Likes:number; Description:string }
const items: DataItem[] = Array.from({length:13}, (_, index) => ({
  Id: index,
  Title: (zh ? '项目 ' : 'Item ') + (index + 1),
  ImageLocation: files['../../../assets/SampleMedia/LandscapeImage' + (index + 1) + '.jpg'] ?? '',
  Views: 123 + (index * 119 % 855),
  Likes: 15 + (index * 13 % 77),
  Description: descriptions[index % descriptions.length] ?? '',
}))
const eightItems = computed(() => items.slice(0,8))
const selected = shallowRef<DataItem | null>(null)
const container = ref<InstanceType<typeof Grid>>()
const coordinated = ref<InstanceType<typeof Grid>>()
const detailPhotoSlot = ref<InstanceType<typeof Grid>>()
const detailPhotoWidth = ref(0)
watch(detailPhotoSlot, (slot, _, cleanup) => {
  const element = slot?.Element
  if (!element) return
  const measure = () => { detailPhotoWidth.value = element.clientWidth }
  const observer = new ResizeObserver(measure)
  measure()
  observer.observe(element)
  cleanup(() => { observer.disconnect(); detailPhotoWidth.value = 0 })
}, { flush: 'post' })
const destination = ref<{ Element?: HTMLElement } | null>(null)
const backButton = ref<InstanceType<typeof Button>>()
const repeater = ref<{ GetOrCreateElement?: (index: number) => HTMLElement | null }>()
const key = useId()
const cardHeight = ref(300)
let cardSizer: ResizeObserver | undefined
onMounted(() => {
  const root = container.value?.Element
  if (props.Kind !== 'Card' || !root) return
  const resizeGrid = () => {
    const width = Math.min(1400, root.clientWidth)
    const rows = Math.ceil(eightItems.value.length / Math.max(1, Math.floor(width / 158)))
    cardHeight.value = Math.min(700, Math.max(300, rows * 118))
  }
  cardSizer = new ResizeObserver(resizeGrid)
  cardSizer.observe(root)
  resizeGrid()
})
let active: ConnectedAnimation | null = null
let sourceItem: HTMLElement | null = null
let sourceScroller: HTMLElement | null = null
let sourceScroll = 0
let mounted = true
let generation = 0
const SOURCE_ITEM = '.win-list-item,.win-grid-item,.win-items-repeater-element'
const SOURCE_VISUAL = '.connected-source-visual'
async function animateBetween(
  source: HTMLElement | null, target: () => HTMLElement | null | undefined,
  mutation: () => void, backward = false,
) {
  const version = ++generation
  active?.Cancel()
  const service = source ? ConnectedAnimationService.GetForCurrentView(source.ownerDocument) : null
  const pending = source && service ? service.PrepareToAnimate(key,source) : null
  const animation = pending ? service?.GetAnimation(key) ?? null : null
  active = animation
  if (animation && backward) animation.Configuration = new DirectConnectedAnimationConfiguration()
  mutation()
  await nextTick()
  if (animation && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const isCurrent = () => mounted && version === generation
    const companion = () => !backward && coordinated.value?.Element
    const staging = stageConnectedTarget(target, isCurrent, companion, true)
    try {
      const visual = await staging.ready()
      const panel = companion()
      if (!isCurrent() || !visual || !animation.TryStart(visual, panel ? [panel] : [])) {
        animation.Cancel()
      }
    } finally {
      staging.release()
    }
  } else animation?.Cancel()
  return mounted && version === generation
}
function show(item: DataItem, target?: Element | null) {
  if (selected.value) return
  sourceItem = target?.closest<HTMLElement>(SOURCE_ITEM) ?? container.value?.Element?.querySelectorAll<HTMLElement>(SOURCE_ITEM)[item.Id] ?? null
  sourceScroller = sourceItem?.closest<HTMLElement>('.win-scroll-viewer-viewport') ?? null
  sourceScroll = sourceScroller?.scrollTop ?? 0
  if (sourceScroller && !container.value?.Element?.contains(sourceScroller)) sourceScroller = null
  const visual = sourceItem?.querySelector<HTMLElement>(SOURCE_VISUAL) ?? null
  void animateBetween(visual, () => destination.value?.Element, () => { selected.value = item }).then(current => {
    if (current) backButton.value?.Element?.focus({ preventScroll:true })
  })
}
function itemClicked(_sender: unknown, args: { ClickedItem?: DataItem; OriginalSource?: unknown }) {
  if (args?.ClickedItem) show(args.ClickedItem, args.OriginalSource instanceof Element ? args.OriginalSource : null)
}
function repeaterClicked(sender: { Element?: Element }) {
  const wrapper = sender.Element?.closest<HTMLElement>('.win-items-repeater-element')
  if (!wrapper) return
  const item = items[Number(wrapper.dataset.index)]
  if (item) show(item, wrapper)
}
function goBack() {
  const selection = selected.value
  if (!selection) return
  let didRestoreScroll = false
  const target = () => {
    if (!didRestoreScroll && sourceScroller?.isConnected) {
      sourceScroller.scrollTop = sourceScroll
      didRestoreScroll = true
    }
    const panel = container.value?.Element
    if (!sourceItem?.isConnected || !sourceItem.querySelector(SOURCE_VISUAL)) {
      if (props.Kind === 'Repeater') {
        const element = repeater.value?.GetOrCreateElement?.(selection.Id)
        sourceItem = element?.closest<HTMLElement>('.win-items-repeater-element')
          ?? panel?.querySelector<HTMLElement>('.win-items-repeater-element[data-index="' + selection.Id + '"]') ?? null
      } else sourceItem = panel?.querySelectorAll<HTMLElement>(SOURCE_ITEM)[selection.Id] ?? null
    }
    return sourceItem?.querySelector<HTMLElement>(SOURCE_VISUAL) ?? null
  }
  void animateBetween(destination.value?.Element ?? null, target, () => { selected.value = null }, true).then(current => {
    if (!current) return
    target()
    const tabStop = sourceItem && (props.Kind === 'Repeater' ? sourceItem.querySelector<HTMLElement>('.connected-repeater-item') : sourceItem)
    tabStop?.focus({ preventScroll:true })
  })
}
onBeforeUnmount(() => { mounted = false; active?.Cancel(); cardSizer?.disconnect() })
</script>

<style scoped>
.connected-collection { min-width:0; min-height:0; overflow:clip; }
.connected-Card :deep(.win-grid-item) { margin:4px; }
.connected-collection-source.is-covered { visibility:hidden; pointer-events:none; }
.connected-card-preview, .connected-detail-card { overflow:hidden; }
.connected-detail-media { min-width:0; }
.connected-detail-media :deep(.win-image-host) { max-inline-size:100%; }
.connected-detail-card { max-width:100%; max-height:100%; }
.connected-Repeater :deep(.connected-repeater-item) { width:100%; height:100%; overflow:hidden; }
</style>
