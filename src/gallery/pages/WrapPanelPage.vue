<template>
  <ScrollViewer class="gallery-page-scroll" VerticalScrollBarVisibility="Auto" VerticalScrollMode="Auto">
    <StackPanel class="gallery-item-page wrap-panel-page">
      <ControlExample :HeaderText="t('wrappanel.basic')" :Xaml="basicCode" :Theme="pageTheme"
        :Substitutions="[{Key:'Orientation',Value:orientation},{Key:'PanelHeight',Value:String(hostHeight)},{Key:'ItemSpacing',Value:String(itemSpacing)},{Key:'LineSpacing',Value:String(lineSpacing)},{Key:'Padding',Value:String(padding)}]">
        <ControlExample.Example>
          <Border class="wrap-demo-host" Width="360" MaxWidth="100%" :Height="hostHeight" HorizontalAlignment="Left"
            Background="{ThemeResource CardBackgroundFillColorSecondaryBrush}" BorderBrush="{ThemeResource CardStrokeColorDefaultBrush}"
            BorderThickness="1" CornerRadius="{StaticResource ControlCornerRadius}">
            <WrapPanel class="wrap-basic" :Orientation="orientation" :ItemSpacing="itemSpacing" :LineSpacing="lineSpacing" :Padding="padding" Height="100%">
              <Border v-for="(width,i) in widths" :key="i" :MinWidth="width" Padding="12,8" Background="{ThemeResource ControlFillColorDefaultBrush}"
                BorderBrush="{ThemeResource ControlStrokeColorDefaultBrush}" BorderThickness="1" CornerRadius="{StaticResource ControlCornerRadius}">
                <TextBlock :Text="t('wrappanel.item.'+i)" />
              </Border>
            </WrapPanel>
          </Border>
        </ControlExample.Example>
        <ControlExample.Options>
          <StackPanel Spacing="12">
            <RadioButtons :Header="t('wrappanel.orientation')" :ItemsSource="orientationLabels" SelectedIndex="{x:Bind orientationIndex, Mode=TwoWay}" />
            <Slider :Header="t('wrappanel.itemSpacing')" Minimum="0" Maximum="24" StepFrequency="2" TickFrequency="2" SnapsTo="Ticks" v-model:Value="itemSpacing" />
            <Slider :Header="t('wrappanel.lineSpacing')" Minimum="0" Maximum="24" StepFrequency="2" TickFrequency="2" SnapsTo="Ticks" v-model:Value="lineSpacing" />
            <Slider :Header="t('wrappanel.padding')" Minimum="0" Maximum="24" StepFrequency="2" TickFrequency="2" SnapsTo="Ticks" v-model:Value="padding" />
          </StackPanel>
        </ControlExample.Options>
      </ControlExample>
      <ControlExample :HeaderText="t('wrappanel.stretchExample')" :Xaml="stretchCode" :Theme="pageTheme"
        :Substitutions="[{Key:'ItemsStretch',Value:stretch ? 'Last' : 'None'}]">
        <ControlExample.Example>
          <Border class="wrap-demo-host" Width="360" MaxWidth="100%" HorizontalAlignment="Left"
            Background="{ThemeResource CardBackgroundFillColorSecondaryBrush}" BorderBrush="{ThemeResource CardStrokeColorDefaultBrush}"
            BorderThickness="1" CornerRadius="{StaticResource ControlCornerRadius}">
            <WrapPanel class="wrap-stretch" ItemSpacing="8" :ItemsStretch="stretch ? 'Last' : 'None'" Padding="12">
              <Border v-for="i in 5" :key="i" Width="72" Padding="12,8" Background="{ThemeResource ControlFillColorDefaultBrush}"
                BorderBrush="{ThemeResource ControlStrokeColorDefaultBrush}" BorderThickness="1" CornerRadius="{StaticResource ControlCornerRadius}">
                <TextBlock :Text="t('wrappanel.number.'+i)" />
              </Border>
              <Border class="wrap-last" Padding="12,8" Background="{ThemeResource AccentFillColorDefaultBrush}"
                BorderBrush="{ThemeResource ControlStrokeColorDefaultBrush}" BorderThickness="1" CornerRadius="{StaticResource ControlCornerRadius}">
                <TextBlock :Text="t('wrappanel.last')" Foreground="{ThemeResource TextOnAccentFillColorPrimaryBrush}" />
              </Border>
            </WrapPanel>
          </Border>
        </ControlExample.Example>
        <ControlExample.Options>
          <ToggleSwitch Header="ItemsStretch" OnContent="Last" OffContent="None" v-model:IsOn="stretch" />
        </ControlExample.Options>
      </ControlExample>
    </StackPanel>
  </ScrollViewer>
</template>

<script setup lang="ts">
import { computed, provide, ref } from 'vue'
import { Border, RadioButtons, ScrollViewer, Slider, StackPanel, TextBlock, ToggleSwitch, WrapPanel } from 'winuionweb'
import { useI18n, xamlScopeKey } from 'winuionweb/runtime'
import ControlExample from '../../components/ControlExample.vue'
import { createPageState } from '../../utils/pageState'
import basic from '../samples/WrapPanel/WrapPanelBasic.txt?raw'
import last from '../samples/WrapPanel/WrapPanelItemsStretch.txt?raw'

const { t } = useI18n()
const { pageTheme } = createPageState('wrappanel')
const orientationIndex = ref(0)
provide(xamlScopeKey, { orientationIndex })
const orientation = computed(() => orientationIndex.value === 1 ? 'Vertical' : 'Horizontal')
const hostHeight = computed(() => orientation.value === 'Vertical' ? 360 : 200)
const orientationLabels = computed(() => [t('wrappanel.horizontal'),t('wrappanel.vertical')])
const itemSpacing = ref(8), lineSpacing = ref(8), padding = ref(12), stretch = ref(true)
const widths = [72,112,88,128,80,104,76,120,92,132]
const xaml = (source: string) => source.match(/^--- xaml\r?\n([\s\S]*?)(?=^--- |(?![\s\S]))/m)?.[1].trim() ?? ''
const basicCode = xaml(basic), stretchCode = xaml(last)
</script>

<style scoped>
.wrap-demo-host { overflow:hidden; }
</style>
