<template>
  <ScrollViewer class="gallery-page-scroll" VerticalScrollBarVisibility="Auto" VerticalScrollMode="Auto">
    <StackPanel class="gallery-item-page app-notification-page">
      <StackPanel Spacing="8" Margin="0,16,0,0">
        <InfoBar IsOpen="True" IsClosable="False" :Message="t(desktop ? (desktop.Platform === 'win32' ? 'shell.app.windowsNotice' : 'shell.app.desktopNotice') : 'shell.platform.appWeb')" />
        <InfoBar IsOpen="True" IsClosable="False" Severity="Warning" :Title="t('shell.app.noise')" :Message="t('shell.app.noiseMessage')" />
      </StackPanel>
      <ControlExample v-for="(sample, index) in appNotificationSamples" :key="sample.path" :SampleDefinition="sample.path"
        :HeaderText="t('shell.app.heading.' + kinds[index])" :Theme="pageTheme" :Xaml="sample.xaml" :CSharp="sample.csharp"
        :Substitutions="index === 1 ? [{ Key: 'SelectedAppNotificationSoundEvent', Value: sounds[soundIndex] ?? 'Default' }] : []">
        <ControlExample.Example>
          <StackPanel Spacing="8">
            <Button :Content="t('shell.app.button.' + kinds[index])" :IsEnabled="!busy && !notAvailable(index)"
              @Click="show(index)" />
            <TextBlock v-if="notAvailable(index)" :Text="t(notAvailable(index)!)" TextWrapping="Wrap" />
            <TextBlock v-else-if="results[index]" :Text="results[index]" TextWrapping="Wrap" aria-live="polite" />
            <StackPanel v-if="index === 3 && surveyResult && !notAvailable(index)" Spacing="4" aria-live="polite">
              <TextBlock :Text="t('shell.app.survey.received')" FontWeight="SemiBold" />
              <TextBlock :Text="t('shell.app.survey.rating') + ': ' + ratingLabels[surveyResult.Rating - 1]" TextWrapping="Wrap" />
              <TextBlock v-if="surveyResult.Comment" :Text="t('shell.app.survey.comment') + ': ' + surveyResult.Comment" TextWrapping="Wrap" />
            </StackPanel>
          </StackPanel>
        </ControlExample.Example>
        <ControlExample.Options v-if="index === 1">
          <ComboBox v-if="features?.Sound" Width="180" :Header="t('shell.app.sound.header')"
            :ItemsSource="soundLabels" :SelectedIndex="soundIndex"
            @SelectionChanged="(event: { SelectedIndex: number }) => soundIndex = event.SelectedIndex" />
          <TextBlock v-else :Text="t(desktop ? 'shell.app.desktopAudio' : 'shell.app.audio')" TextWrapping="Wrap" />
        </ControlExample.Options>
      </ControlExample>
    </StackPanel>
  </ScrollViewer>
</template>

<script setup lang="ts">
import { onBeforeUnmount, onMounted, reactive, ref } from 'vue'
import { Button, ComboBox, InfoBar, ScrollViewer, StackPanel, TextBlock } from 'winuionweb'
import { useI18n } from 'winuionweb/runtime'
import { createShellApi, type NativeAppNotificationOptions, type NativeNotificationFeatures, type NativeNotificationSurvey } from 'winuionweb/system'
import ControlExample from '../../components/ControlExample.vue'
import { createPageState } from '../../utils/pageState'
import { getGalleryDesktopHost } from '../../utils/desktopHost'
import galleryIcon from '../../assets/AppIcon-192.png'
import personPicture from '../../assets/GalleryPersonPicture.png'
import harbor from '../samples/AppNotification/LandscapeImage5.jpg'
import { getNotificationRegistration } from './notificationRegistration'
import { appNotificationSamples } from './shellNotificationSamples'

const { t } = useI18n()
const { pageTheme } = createPageState('appnotification')
const kinds = ['basic', 'logo', 'image', 'controls', 'progress'] as const
const sounds = ['Default', 'IM', 'Reminder', 'SMS', 'Alarm', 'Call'] as const
const nativeFeatureByKind = { image: 'HeroImage', controls: 'Controls', progress: 'Progress' } as const
const desktop = getGalleryDesktopHost()
const shell = createShellApi(desktop)
const nativeAvailable = ref<boolean>()
const features = ref<NativeNotificationFeatures>()
const busy = ref(false)
const soundIndex = ref(0)
const soundLabels = sounds.map(name => t('shell.app.sound.' + name))
const ratingLabels = [1, 2, 3, 4, 5].map(rating => t('shell.app.survey.rating' + rating))
const surveyResult = ref<NativeNotificationSurvey>()
const results = reactive<Record<number, string>>({})
let stopSurvey: (() => void) | undefined
let active = true

async function readSurvey() {
  try {
    const submitted = await shell.TakeNotificationSurveyAsync()
    if (active && submitted) surveyResult.value = submitted
  } catch { /* Notifications can still be displayed even if this host lacks survey callbacks. */ }
}
onMounted(async () => {
  if (!desktop) return
  stopSurvey = shell.SubscribeNotificationSurvey(() => { void readSurvey() })
  void readSurvey()
  try {
    const caps = await shell.GetCapabilitiesAsync()
    if (!active) return
    nativeAvailable.value = caps.Notifications
    features.value = caps.NotificationFeatures
  } catch { if (active) nativeAvailable.value = false }
})
onBeforeUnmount(() => {
  active = false
  stopSurvey?.()
})

function notAvailable(index: number): string | undefined {
  const kind = kinds[index]
  if (!kind) return 'shell.app.result.Unsupported'
  if (!desktop) return index >= 3 ? 'shell.app.unavailable.' + kind : undefined
  if (nativeAvailable.value === undefined) return 'shell.app.checking'
  if (!nativeAvailable.value) return 'shell.app.result.DesktopUnsupported'
  if (kind in nativeFeatureByKind &&
      !features.value?.[nativeFeatureByKind[kind as keyof typeof nativeFeatureByKind]]) return 'shell.app.desktopUnavailable.' + kind
}

async function show(index: number) {
  const kind = kinds[index]
  if (busy.value || !kind || notAvailable(index)) return
  busy.value = true
  results[index] = ''
  if (kind === 'controls') surveyResult.value = undefined
  try {
    const base = new URL(import.meta.env.BASE_URL, location.href)
    const launch = new URL('#/appnotification', base).href
    const notification: NativeAppNotificationOptions = {
      Title: t('shell.app.notificationTitle.' + kind),
      Body: t('shell.app.notificationBody.' + kind),
      Icon: new URL(kind === 'logo' ? personPicture : galleryIcon, location.href).href,
      Image: kind === 'image' ? new URL(harbor, location.href).href : undefined,
      Tag: 'winuionweb-gallery-' + kind,
      LaunchUrl: desktop ? '#/appnotification' : launch,
    }
    if (desktop) {
      if (kind === 'logo' && features.value?.Sound) {
        notification.Sound = sounds[soundIndex.value] ?? 'Default'
        notification.CircularLogo = true
      }
      if (kind === 'image') notification.Attribution = t('shell.app.attribution')
      if (kind === 'controls') notification.Survey = {
        Ratings: ratingLabels, Placeholder: t('shell.app.survey.placeholder'),
        Submit: t('shell.app.survey.submit'),
      }
      if (kind === 'progress') notification.Progress = {
        Title: t('shell.app.progress.title'), Status: t('shell.app.progress.status'), Value: 0.6, ValueText: '60%',
      }
    }
    const result = await shell.ShowAppNotificationAsync(notification, getNotificationRegistration)
    results[index] = t('shell.app.result.' + result)
  } catch {
    results[index] = t(desktop ? 'shell.app.result.DesktopFailed' : 'shell.app.result.Failed')
  } finally {
    busy.value = false
  }
}
</script>
