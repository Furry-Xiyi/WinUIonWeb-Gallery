<template>
  <Page>
    <ScrollViewer class="gallery-page-scroll" VerticalScrollBarVisibility="Auto" VerticalScrollMode="Auto">
      <StackPanel class="gallery-item-page">
        <StackPanel class="gallery-page-content">
          <ControlExample SampleDefinition="ConnectedAnimation\ConnectedAnimationListPage.txt" :HeaderText="labels.list"
            :Theme="pageTheme" HorizontalContentAlignment="Stretch">
            <ControlExample.Example>
              <Frame x:Name="CollectionContentFrame" Height="750" class="connected-demo-frame">
                <ConnectedCollectionSample Kind="List" />
              </Frame>
            </ControlExample.Example>
          </ControlExample>
          <ControlExample SampleDefinition="ConnectedAnimation\ConnectedAnimationElementsSame.txt" :HeaderText="labels.cards"
            :Theme="pageTheme" HorizontalContentAlignment="Stretch">
            <ControlExample.Example>
              <Frame x:Name="CardFrame" MinHeight="300" MaxHeight="700" class="connected-demo-frame connected-card-frame">
                <ConnectedCollectionSample Kind="Card" />
              </Frame>
            </ControlExample.Example>
          </ControlExample>
          <ControlExample SampleDefinition="ConnectedAnimation\SimpleConnectedAnimation.txt" :HeaderText="labels.simple"
            :Theme="pageTheme" HorizontalContentAlignment="Stretch">
            <ControlExample.Options>
              <StackPanel>
                <Button HorizontalAlignment="Stretch" :Content="labels.navigate" @Click="navigate" />
                <TextBlock Margin="0,6" Style="{ThemeResource BaseTextBlockStyle}" :Text="labels.config" />
                <RadioButtons v-model:SelectedIndex="configuration">
                  <RadioButton v-for="name in modes" :key="name" :Content="name" />
                </RadioButtons>
              </StackPanel>
            </ControlExample.Options>
            <ControlExample.Example>
              <Frame x:Name="ContentFrame" Height="500" MinHeight="300" class="connected-demo-frame">
                <ScrollViewer VerticalScrollMode="Auto" VerticalScrollBarVisibility="Auto">
                  <Grid v-if="!secondPage" class="connected-simple-source">
                    <Grid.ColumnDefinitions>
                      <ColumnDefinition Width="Auto" /><ColumnDefinition Width="*" /><ColumnDefinition Width="*" />
                    </Grid.ColumnDefinitions>
                    <Grid.RowDefinitions><RowDefinition Height="Auto" /><RowDefinition Height="Auto" /><RowDefinition Height="*" /></Grid.RowDefinitions>
                    <Grid Grid.Column="1" MinHeight="150" Margin="6" Background="DarkGray" />
                    <Grid Grid.Column="2" MinHeight="150" Margin="6" Background="LightGray" />
                    <Grid Grid.Column="1" Grid.Row="1" MinHeight="150" Margin="6" Background="LightGray" />
                    <Grid Grid.Column="2" Grid.Row="1" MinHeight="150" Margin="6" Background="DarkGray" />
                    <Grid ref="accentTile" class="connected-simple-source-tile" Grid.RowSpan="2" MinHeight="150" Margin="5" Background="{ThemeResource SystemAccentColor}" />
                    <TextBlock Grid.Row="2" Grid.ColumnSpan="3" Margin="6,12" Style="{ThemeResource BodyTextBlockStyle}"
                      :Text="labels.paragraph" TextWrapping="WrapWholeWords" />
                  </Grid>
                  <Grid v-else class="connected-simple-destination">
                    <Grid.ColumnDefinitions><ColumnDefinition Width="Auto" /><ColumnDefinition Width="*" /></Grid.ColumnDefinitions>
                    <Grid ref="accentTile" class="connected-simple-destination-tile" Width="150" Height="200" MinHeight="150" Margin="12" VerticalAlignment="Top" Background="{ThemeResource SystemAccentColor}" />
                    <Grid ref="simpleCompanion" Grid.Column="1" Margin="12" VerticalAlignment="Top">
                      <StackPanel MinHeight="200">
                        <TextBlock Margin="0,0,0,12" Style="{ThemeResource TitleTextBlockStyle}" :Text="labels.heading" TextWrapping="WrapWholeWords" />
                        <TextBlock :Text="labels.paragraph" TextWrapping="WrapWholeWords" />
                      </StackPanel>
                    </Grid>
                  </Grid>
                </ScrollViewer>
              </Frame>
            </ControlExample.Example>
          </ControlExample>
          <ControlExample SampleDefinition="ConnectedAnimation\ConnectedAnimationItemsrepeater.txt" :HeaderText="labels.repeater"
            :Theme="pageTheme" HorizontalContentAlignment="Stretch">
            <ControlExample.Example>
              <StackPanel>
                <TextBlock Margin="0,0,0,12" :Text="labels.repeaterDescription" TextWrapping="WrapWholeWords" />
                <Frame x:Name="ItemsRepeaterFrame" Height="400" class="connected-demo-frame">
                  <ConnectedCollectionSample Kind="Repeater" />
                </Frame>
              </StackPanel>
            </ControlExample.Example>
          </ControlExample>
        </StackPanel>
      </StackPanel>
    </ScrollViewer>
  </Page>
</template>

<script setup lang="ts">
import { nextTick, onBeforeUnmount, ref, useId } from 'vue'
import { Button, ColumnDefinition, Frame, Grid, Page, RadioButton, RadioButtons, RowDefinition, ScrollViewer, StackPanel, TextBlock } from 'winuionweb'
import { BasicConnectedAnimationConfiguration, ConnectedAnimationService, DirectConnectedAnimationConfiguration, GravityConnectedAnimationConfiguration, useI18n, type ConnectedAnimation } from 'winuionweb/runtime'
import ControlExample from '../../components/ControlExample.vue'
import { createPageState } from '../../utils/pageState'
import ConnectedCollectionSample from '../samples/ConnectedAnimation/ConnectedCollectionSample.vue'
import { animateEntranceTheme, prefersReducedMotion } from '../samples/transitionTiming'
import { stageConnectedTarget } from '../samples/connectedTarget'

defineOptions({ name:'ConnectedAnimationPage' })
const { pageTheme } = createPageState('connectedanimation')
const { locale } = useI18n()
const zh = locale === 'zh-CN'
const labels = zh ? {
  list:'列表页与详情页之间的连接动画',
  cards:'同一页面元素之间的连接动画',
  simple:'简单的连接动画',
  repeater:'ItemsRepeater 的连接动画',
  repeaterDescription:'与 ListView 和 GridView 不同，ItemsRepeater 不提供内置的连接动画方法。可直接调用 ConnectedAnimationService.PrepareToAnimate() 并在可视树中查找目标元素。点击项目试试连接动画。',
  navigate:'导航',config:'配置',heading:'示例页面',
  paragraph:'此示例在两种布局之间移动同一个强调色元素，同时调整它的尺寸。选择一种配置，再点击导航，观察运动轨迹和内容如何进入画面。'
} : {
  list:'A connected animation between a list page and a detail page',
  cards:'A connected animation between elements on the same page',
  simple:'A simple connected animation',
  repeater:'Connected animation with ItemsRepeater',
  repeaterDescription:'Unlike ListView and GridView, ItemsRepeater does not have built-in ConnectedAnimation methods. Use ConnectedAnimationService.PrepareToAnimate() directly, and manually find the target element in the visual tree. Click an item to navigate with a connected animation.',
  navigate:'Navigate',config:'Configurations',heading:'Lorem ipsum dolor sit amet, consectetur adipiscing elit',
  paragraph:'Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat.'
}
const modes = zh ? ['默认','重力','直接','基本'] : ['Default','Gravity','Direct','Basic']
const secondPage = ref(false)
const configuration = ref(0)
const accentTile = ref<InstanceType<typeof Grid>>()
const simpleCompanion = ref<InstanceType<typeof Grid>>()
const simpleKey = useId()
let active: ConnectedAnimation | null = null
let companionAnimations: Animation[] = []
let mounted = true
let generation = 0

async function navigate() {
  const version = ++generation
  active?.Cancel()
  companionAnimations.forEach(animation => animation.cancel())
  companionAnimations = []
  const source = accentTile.value?.Element
  const service = source ? ConnectedAnimationService.GetForCurrentView(source.ownerDocument) : null
  let animation: ConnectedAnimation | null = null
  if (source && service) {
    const prepared = service.PrepareToAnimate(simpleKey, source)
    if (configuration.value === 1) prepared.Configuration = new GravityConnectedAnimationConfiguration()
    if (configuration.value === 2) prepared.Configuration = new DirectConnectedAnimationConfiguration()
    if (configuration.value === 3) prepared.Configuration = new BasicConnectedAnimationConfiguration()
    animation = service.GetAnimation(simpleKey)
  }
  active = animation
  secondPage.value = !secondPage.value
  await nextTick()
  if (!mounted || version !== generation || prefersReducedMotion()) { animation?.Cancel(); return }
  if (!animation) return

  const companion = () => simpleCompanion.value?.Element
  const isCurrent = () => mounted && version === generation
  const staging = stageConnectedTarget(() => accentTile.value?.Element, isCurrent, companion)
  try {
    const target = await staging.ready()
    if (!isCurrent() || !target || !animation.TryStart(target)) {
      animation.Cancel()
      return
    }
    // This sample uses EntranceThemeTransition rather than a coordinated element.
    const panel = companion()
    const entrance = panel && animateEntranceTheme(panel)
    if (entrance) companionAnimations.push(entrance)
  } finally {
    staging.release()
  }
}
onBeforeUnmount(() => { mounted = false; active?.Cancel(); companionAnimations.forEach(animation => animation.cancel()) })
</script>

<style scoped>
.connected-demo-frame { overflow:clip; min-width:0; container-type:inline-size; }
.connected-card-frame { height:auto; }
.connected-simple-source-tile { min-width:clamp(80px,44cqw,250px); }
.connected-simple-destination-tile { max-width:32cqw; }
</style>
