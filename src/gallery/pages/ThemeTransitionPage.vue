<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref } from 'vue'
import { Button, Ellipse, Grid, ListView, Page, Popup, Rectangle, ScrollViewer, StackPanel, TextBlock } from 'winuionweb'
import { useI18n } from 'winuionweb/runtime'
import ControlExample from '../../components/ControlExample.vue'
import { animateEntranceTheme, prefersReducedMotion, themeMotionEase } from '../samples/transitionTiming'
import { transitionSample } from '../samples/transitionSample'
import { createPageState } from '../../utils/pageState'
const { locale } = useI18n()
const { pageTheme } = createPageState('themetransition', { inheritTheme: true })
const l = (en: string, zh: string) => locale === 'zh-CN' ? zh : en
const headers = computed(() => ({
  entrance: l('Use the EntranceThemeTransition when adding items to your page.', '使用 EntranceThemeTransition 为加入页面的项播放进入动画。'),
  reposition: l('Use the RepositionThemeTransition to react to layout changes.', '使用 RepositionThemeTransition 为布局变化播放重新定位动画。'),
  content: l('Use ContentThemeTransition to animate content refreshes.', '使用 ContentThemeTransition 为内容刷新播放动画。'),
  addDelete: l('Use AddDeleteThemeTransition to animate adding and removing items from a collection.', '使用 AddDeleteThemeTransition 为添加或删除项播放动画。'),
  popup: l('Use PopupThemeTransition to animate opening and closing a popup.', '使用 PopupThemeTransition 为打开和关闭弹出窗口播放动画。')
}))
interface Item { id: number; added: boolean }
let nextRect = 5
let nextId = 10
const rectangles = ref(Array.from({ length: 5 }, (_, i) => ({ id: i, order: i })))
const middle = ref(true)
const refreshed = ref(false)
const items = ref<Item[]>(Array.from({ length: 10 }, (_, i) => ({ id: i, added: false })))
const list = computed(() => items.value.map(({ id, added }) => (added ? l('New Item ', '新项 ') : l('Item ', '项 ')) + id))
const content = computed(() => Array.from({ length: 5 }, (_, i) =>
  (refreshed.value ? l('Updated content ', '已更新内容 ') : l('Item ', '项 ')) + i))
const entrance = ref<InstanceType<typeof StackPanel>>()
const blue = ref<InstanceType<typeof Rectangle>>()
const refreshGrid = ref<InstanceType<typeof Grid>>()
const popupContent = ref<InstanceType<typeof Grid>>()
const popupTrigger = ref<InstanceType<typeof Button>>()
const closeButton = ref<InstanceType<typeof Button>>()
const popupOpen = ref(false)
const announcement = ref('')
let repositionAnimation: Animation | undefined
let refreshAnimations: Animation[] = []
let refreshRun = 0
let popupAnimations: Animation[] = []
let popupRun = 0
const element = (component: { Element?: unknown; $el?: unknown } | undefined) => {
  const el = component?.Element ?? component?.$el
  return el instanceof HTMLElement ? el : null
}
function animateRectangles(first: number) {
  const group = element(entrance.value)?.querySelectorAll<HTMLElement>('[data-entrance-added]')
  Array.from(group ?? []).slice(first).forEach((rectangle, index) => animateEntranceTheme(rectangle, index * 35))
}
onMounted(() => animateRectangles(0))
async function addRectangles(amount: number) {
  const first = rectangles.value.length
  for (let i = 0; i < amount; i++) rectangles.value.push({ id: nextRect++, order: i })
  announcement.value = l('Added rectangles: ', '已添加矩形：') + amount
  await nextTick()
  animateRectangles(first)
}
function clear() {
  rectangles.value = []
  announcement.value = l('All rectangles cleared.', '已清除全部矩形。')
}
async function reposition() {
  const host = element(blue.value)
  const start = host?.getBoundingClientRect().left
  repositionAnimation?.cancel()
  middle.value = !middle.value
  await nextTick()
  if (host && start !== undefined && !prefersReducedMotion()) {
    const offset = start - host.getBoundingClientRect().left
    if (offset) repositionAnimation = host.animate({ translate: [offset + 'px', '0px'] }, { duration: 367, easing: themeMotionEase })
  }
  announcement.value = middle.value ? l('Element restored.', '已恢复元素。') : l('Element repositioned.', '已重新定位元素。')
}
const rows = () => Array.from(element(refreshGrid.value)?.querySelectorAll<HTMLElement>('.win-list-item') ?? [])
const stopRefresh = () => { refreshAnimations.forEach(animation => animation.cancel()); refreshAnimations = [] }
async function refresh() {
  const run = ++refreshRun
  stopRefresh()
  if (!prefersReducedMotion()) {
    refreshAnimations = rows().map(row => row.animate({ opacity: [1, 0] }, { duration: 50, easing: 'linear', fill: 'forwards' }))
    await Promise.allSettled(refreshAnimations.map(animation => animation.finished))
  }
  if (run !== refreshRun) return
  refreshed.value = true
  stopRefresh()
  await nextTick()
  if (run !== refreshRun) return
  if (!prefersReducedMotion()) {
    refreshAnimations = rows().flatMap(row => [
      row.animate({ translate: ['0px 28px', '0px 0px'] }, { duration: 500, easing: themeMotionEase }),
      row.animate({ opacity: [0, 1] }, { duration: 170, delay: 50, easing: themeMotionEase, fill: 'backwards' })
    ])
  }
  announcement.value = l('Data refreshed.', '已刷新数据。')
}
function edit(action: 'add' | 'delete' | 'both') {
  const updated = items.value.slice(action === 'add' ? 0 : 1)
  if (action !== 'delete') updated.push({ id: nextId++, added: true })
  items.value = updated
  announcement.value = action === 'both' ? l('Item added and item deleted.', '已添加并删除一项。')
    : action === 'add' ? l('Item added.', '已添加项。') : l('Item deleted.', '已删除项。')
}
const stopPopup = () => { popupAnimations.forEach(animation => animation.cancel()); popupAnimations = [] }
function showPopup() {
  ++popupRun
  stopPopup()
  popupOpen.value = true
}
function openedPopup() {
  if (!popupOpen.value) return
  const host = element(popupContent.value)
  if (host && !prefersReducedMotion()) popupAnimations = [
    host.animate({ translate: ['0px 40px', '0px 0px'] }, { duration: 367, easing: themeMotionEase }),
    host.animate({ opacity: [0, 1] }, { duration: 83, delay: 83, easing: 'linear', fill: 'backwards' })
  ]
  element(closeButton.value)?.focus({ preventScroll: true })
}
async function closePopup() {
  const run = ++popupRun
  const host = element(popupContent.value)
  const from = host ? Number(getComputedStyle(host).opacity) : 1
  stopPopup()
  if (host && !prefersReducedMotion()) {
    popupAnimations = [host.animate({ opacity: [from, 0] }, { duration: 83, easing: 'linear', fill: 'forwards' })]
    await Promise.allSettled(popupAnimations.map(animation => animation.finished))
  }
  if (run !== popupRun) return
  popupOpen.value = false
  await nextTick()
  if (run === popupRun) stopPopup()
}
onBeforeUnmount(() => {
  ++popupRun
  ++refreshRun
  stopPopup()
  stopRefresh()
  repositionAnimation?.cancel()
})
function closedPopup() {
  if (!popupOpen.value) element(popupTrigger.value)?.focus({ preventScroll: true })
}
</script>

<template>
  <Page>
    <ScrollViewer class="gallery-page-scroll" VerticalScrollBarVisibility="Auto" VerticalScrollMode="Auto">
      <StackPanel class="gallery-item-page">
        <StackPanel class="gallery-page-content">
          <ControlExample class="theme-transition-example" :HeaderText="headers.entrance" :Theme="pageTheme" v-bind="transitionSample('ThemeTransition/EntrancethemetransitionAddingItemsYour.txt')" SampleDefinition="ThemeTransition/EntrancethemetransitionAddingItemsYour.txt">
            <ControlExample.Example>
              <StackPanel ref="entrance" class="theme-entrance-rectangles" Orientation="Horizontal">
                <Rectangle v-for="rect in rectangles" :key="rect.id" :data-entrance-added="rect.id >= 5 ? 'true' : 'false'"
                  Width="50" Height="50" Margin="5" Fill="LightBlue" />
              </StackPanel>
            </ControlExample.Example>
            <ControlExample.Options>
              <StackPanel>
                <Button HorizontalAlignment="Stretch" :Content="l('Add one','添加一个')" @Click="addRectangles(1)" />
                <Button HorizontalAlignment="Stretch" :Content="l('Add five','添加五个')" @Click="addRectangles(5)" />
                <Button HorizontalAlignment="Stretch" :Content="l('Clear all','全部清除')" @Click="clear" />
              </StackPanel>
            </ControlExample.Options>
          </ControlExample>
          <ControlExample class="theme-transition-example" :HeaderText="headers.reposition" :Theme="pageTheme" v-bind="transitionSample('ThemeTransition/RepositionthemetransitionReactLayoutChanges.txt')" SampleDefinition="ThemeTransition/RepositionthemetransitionReactLayoutChanges.txt">
            <ControlExample.Example>
              <Grid class="theme-reposition-grid" ColumnDefinitions="Auto,Auto,Auto">
                <Rectangle Width="75" Height="75" Margin="5" Fill="Red" />
                <Rectangle v-if="middle" Grid.Column="1" Width="75" Height="75" Margin="5" Fill="Green" />
                <Rectangle ref="blue" Grid.Column="2" Width="75" Height="75" Margin="5" Fill="Blue" />
              </Grid>
            </ControlExample.Example>
            <ControlExample.Options>
              <Button :Content="l('Reposition', '重新定位')" @Click="reposition" />
            </ControlExample.Options>
          </ControlExample>
          <ControlExample class="theme-transition-example" :HeaderText="headers.content" :Theme="pageTheme" v-bind="transitionSample('ThemeTransition/ContentthemetransitionAnimateContentRefreshes.txt')" SampleDefinition="ThemeTransition/ContentthemetransitionAnimateContentRefreshes.txt">
            <ControlExample.Example>
              <Grid ref="refreshGrid" class="theme-content-refresh">
                <ListView :ItemsSource="content" />
              </Grid>
            </ControlExample.Example>
            <ControlExample.Options>
              <Button :Content="l('Refresh data','刷新数据')" @Click="refresh" />
            </ControlExample.Options>
          </ControlExample>
          <ControlExample class="theme-transition-example" :HeaderText="headers.addDelete" :Theme="pageTheme" v-bind="transitionSample('ThemeTransition/AdddeletethemetransitionAnimateAddingRemoving.txt')" SampleDefinition="ThemeTransition/AdddeletethemetransitionAnimateAddingRemoving.txt">
            <ControlExample.Example>
              <Grid><ListView class="theme-add-delete-list" :ItemsSource="list" /></Grid>
            </ControlExample.Example>
            <ControlExample.Options>
              <StackPanel>
                <Button HorizontalAlignment="Stretch" :Content="l('Add','添加')" @Click="edit('add')" />
                <Button HorizontalAlignment="Stretch" :Content="l('Delete','删除')" @Click="edit('delete')" />
                <Button HorizontalAlignment="Stretch" :Content="l('Add and Del','添加并删除')" @Click="edit('both')" />
              </StackPanel>
            </ControlExample.Options>
          </ControlExample>
          <ControlExample class="theme-transition-example" :HeaderText="headers.popup" :Theme="pageTheme" v-bind="transitionSample('ThemeTransition/PopupthemetransitionAnimateOpeningClosing.txt')" SampleDefinition="ThemeTransition/PopupthemetransitionAnimateOpeningClosing.txt">
            <ControlExample.Example>
              <Grid>
                <Button ref="popupTrigger" :Content="l('Show Popup','显示弹出窗口')" HorizontalAlignment="Left" VerticalAlignment="Top" @Click="showPopup" />
                <Popup :IsOpen="popupOpen" :HorizontalOffset="-75" :VerticalOffset="-75" @Opened="openedPopup" @Closed="closedPopup">
                  <Grid ref="popupContent" class="theme-transition-popup" Width="200" Height="200" @keydown.esc.stop="closePopup">
                    <Ellipse Width="200" Height="200" Fill="{ThemeResource FlyoutBackgroundThemeBrush}" Stroke="{ThemeResource SystemControlForegroundChromeGrayBrush}" StrokeThickness="2" />
                    <StackPanel Width="200" Margin="24" VerticalAlignment="Center">
                      <TextBlock Margin="12" HorizontalAlignment="Center" FontFamily="Segoe UI" :Text="l('This is a popup using PopupThemeTransition','这个弹出窗口使用 PopupThemeTransition。')"
                        TextAlignment="Center" TextWrapping="WrapWholeWords" />
                      <Button ref="closeButton" HorizontalAlignment="Center" :Content="l('Close Popup','关闭弹出窗口')" @Click="closePopup" />
                    </StackPanel>
                  </Grid>
                </Popup>
              </Grid>
            </ControlExample.Example>
          </ControlExample>
          <TextBlock class="theme-transition-live" role="status" aria-live="polite" :Text="announcement" />
        </StackPanel>
      </StackPanel>
    </ScrollViewer>
  </Page>
</template>

<style scoped>
.theme-transition-example { margin-top:16px; }
.theme-entrance-rectangles { overflow-x:clip; }
.theme-entrance-rectangles :deep([data-entrance-added]) { flex-shrink:0; }
.theme-content-refresh :deep(.collection-enter .win-list-item-content) { animation:none; }
.theme-transition-live { position:absolute; width:1px; height:1px; overflow:hidden; clip-path:inset(50%); }
</style>
