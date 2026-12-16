import { createApp, defineAsyncComponent, h, shallowRef } from 'vue'
import WinUIOnWeb, { createI18n } from 'winuionweb'
import { connectSystemAccentColorHost, createBrowserSystemAccentColorHostAdapter, type SystemAccentColorPalette } from 'winuionweb/system-accent-color'
import App from './gallery/App.vue'
import HomeHeaderTile from './gallery/components/HomeHeaderTile.vue'
import HorizontalScrollContainer from './components/HorizontalScrollContainer.vue'
import {
  ControlExampleExample,
  ControlExampleOptions,
  ControlExampleOutput,
  ControlExampleSubstitutions,
  ControlExampleSubstitution
} from './components/ControlExampleProperties'
import router from './gallery/router'
import 'winuionweb/style.css'
import './gallery/galleryShell.css'

import manifestTemplate from './manifest.json'
import appIconUrl from './assets/AppIcon.ico?url'
import appIcon180Url from './assets/AppIcon-180.png?url'
import appIcon192Url from './assets/AppIcon-192.png?url'
import appIcon512Url from './assets/AppIcon-512.png?url'
import galleryEnUS from './gallery/Strings/en-US/Resources'
import galleryZhCN from './gallery/Strings/zh-CN/Resources'
import TabViewSamplePage1 from './gallery/samples/TabView/SamplePage1.vue'
import TabViewSamplePage2 from './gallery/samples/TabView/SamplePage2.vue'
import TabViewSamplePage3 from './gallery/samples/TabView/SamplePage3.vue'
import { tabViewHostAdapterKey } from 'winuionweb/runtime'
import { createTabViewPwaHost, readTabViewPwaSession, tabViewPwaHostKey, tabViewPwaSessionKey } from 'winuionweb/api'
import { observePwaWindowChrome, syncPwaWindowChrome } from 'winuionweb/api'
import { connectWindowTitleBarFrame } from 'winuionweb/api'
import { configureTitleBarWindowHost, xamlThemeKey } from 'winuionweb/runtime'
import { createMultipleWindowManager, multipleWindowManagerKey } from 'winuionweb/api'
import { connectApplicationWindowBackdrop, applicationWindowBackdropKey, type ApplicationWindowBackdropConnection } from 'winuionweb/api'

import { galleryWindowMaterial } from './utils/galleryMaterials'
import { createGalleryBackdropAdapter } from './utils/windowsBackdrop'
import { inkHapticsHostKey, type InkHapticsHost } from 'winuionweb/windowing'

// Skip the library's empty-surface "Copy page link" fallback in Gallery.
// Control handlers run first; selected text, links, and images keep their menu.
document.body.addEventListener('contextmenu', event => {
  if (event.defaultPrevented || !(event.target instanceof Element)) return
  const target = event.target
  const selection = !target.closest('input[type="password"]') && document.getSelection()?.toString()
  const image = target.closest<HTMLImageElement>('img')
  if (!selection && !target.closest('a[href]') && !(image?.currentSrc || image?.src)) event.preventDefault()
})

type SystemAccentBridge = { Subscribe: (listener: (palette: SystemAccentColorPalette | string | null) => void) => () => void }
const systemAccentBridge = (window as Window & { winUIOnWebSystemAccent?: SystemAccentBridge }).winUIOnWebSystemAccent
const browserAccent = createBrowserSystemAccentColorHostAdapter()
const nativeAccent = (value: SystemAccentColorPalette | string | null | undefined): SystemAccentColorPalette | null => {
  if (!value) return null
  if (typeof value !== 'string') return value
  if (value.startsWith('#')) return { AccentColor: value }
  try { return JSON.parse(value) as SystemAccentColorPalette }
  catch { return null }
}
const disconnectSystemAccent = connectSystemAccentColorHost(systemAccentBridge ? {
  Read: () => nativeAccent(document.documentElement.dataset.gallerySystemAccent) ?? browserAccent.Read(),
  Subscribe: listener => systemAccentBridge.Subscribe(palette => listener(nativeAccent(palette) ?? browserAccent.Read())),
} : browserAccent)
window.addEventListener('pagehide', event => { if (!event.persisted) disconnectSystemAccent() })
type AppWindowTitleBarPresentation = { BarHeight: number; BarBackground: string; BarForeground: string; ContentInset: number; ShowLabel: boolean }
type AppWindowSampleState = { TitleBar?: AppWindowTitleBarPresentation; Maximizable: boolean; Minimizable: boolean; IsMaximized: boolean }
type AppWindowSampleContent = { Body: string; Title: string; Mode: import('winuionweb/windowing').AppWindowSampleMode | import('winuionweb/windowing').AppWindowTitleBarSampleMode; Close: string; Locale: 'en-US' | 'zh-CN'; Mica: boolean } & AppWindowSampleState
const appWindowBridge = (window as Window & {
  winUIOnWebAppWindowSample?: { GetContent: () => Promise<AppWindowSampleContent | null>; Action: (action: string) => void; SubscribeState: (listener: (state: AppWindowSampleState) => void) => () => void }
}).winUIOnWebAppWindowSample
const windowSample = appWindowBridge ? await appWindowBridge.GetContent() : null
if (windowSample && appWindowBridge) {
  const AppWindowTitleBarSample = defineAsyncComponent(() => import('./gallery/samples/AppWindowTitleBar/AppWindowTitleBarSample.vue'))
  const AppWindowSample = defineAsyncComponent(() => import('./gallery/samples/AppWindow/AppWindowSample.vue'))
  const { Title, Mode, Close: CloseLabel, Locale, Mica } = windowSample
  const i18n = createI18n(Locale, { 'en-US': galleryEnUS, 'zh-CN': galleryZhCN })
  document.documentElement.lang = i18n.locale
  document.title = Title
  const host = document.getElementById('app')!
  Object.assign(host.style, { height: '100%', width: '100%' })
  Object.assign(document.documentElement.style, { height: '100%', overflow: 'hidden' })
  Object.assign(document.body.style, { height: '100%', margin: '0', overflow: 'hidden' })
  const preferred = matchMedia('(prefers-color-scheme: dark)')
  const theme = shallowRef<'light' | 'dark'>('light')
  const apply = () => {
    const setting = localStorage.getItem('winui-theme-setting')
    theme.value = setting === 'dark' || setting !== 'light' && preferred.matches ? 'dark' : 'light'
    document.documentElement.classList.toggle('theme-light', theme.value === 'light')
    document.documentElement.classList.toggle('theme-dark', theme.value === 'dark')
  }
  apply()
  preferred.addEventListener('change', apply)
  window.addEventListener('storage', apply)
  if (Mica) {
    for (const element of [document.documentElement, document.body, host]) element.style.background = 'transparent'
  }
  const sampleState = shallowRef<AppWindowSampleState>(windowSample)
  const stopState = appWindowBridge.SubscribeState(state => { sampleState.value = state })
  void appWindowBridge.GetContent().then(state => { if (state) sampleState.value = state })
  const sampleApp = createApp({ render: () => {
    if (sampleState.value.TitleBar)
      return h(AppWindowTitleBarSample, { Title, Body: windowSample.Body, Mica, TitleBar: sampleState.value.TitleBar })
    return h(AppWindowSample, { Mode: Mode as import('winuionweb/windowing').AppWindowSampleMode, CloseLabel, Mica, IsMaximized: sampleState.value.IsMaximized, Maximizable: sampleState.value.Maximizable, Minimizable: sampleState.value.Minimizable, Action: appWindowBridge.Action })
  } })
  sampleApp.use(WinUIOnWeb, { i18n })
  sampleApp.provide(xamlThemeKey, theme)
  sampleApp.provide('winuiTheme', theme)
  sampleApp.mount(host)
  window.addEventListener('pagehide', event => {
    if (event.persisted) return
    stopState()
    preferred.removeEventListener('change', apply)
    window.removeEventListener('storage', apply)
    sampleApp.unmount()
  })
} else {
const hasBackdropSample = new URLSearchParams(location.search).has('systemBackdropSample')
const systemBackdropSampleBootstrap = hasBackdropSample
  ? await import('./gallery/samples/SystemBackdrops/mountSystemBackdropsWindow').then(module => module.readSystemBackdropSampleSession())
  : undefined
const systemBackdropSampleSession = systemBackdropSampleBootstrap && 'handle' in systemBackdropSampleBootstrap ? systemBackdropSampleBootstrap : undefined
const windowSampleRecoveryFailure = systemBackdropSampleBootstrap && 'RecoveryError' in systemBackdropSampleBootstrap ? systemBackdropSampleBootstrap : undefined
const tabViewPwaSession = readTabViewPwaSession()
const i18n = createI18n(tabViewPwaSession?.Locale ?? systemBackdropSampleBootstrap?.locale ?? navigator.language, {
  'en-US': galleryEnUS,
  'zh-CN': galleryZhCN
})

const manifestResources = manifestTemplate.resources ?? {}
const appTitleKey = manifestResources.title ?? 'app.title'
const appAuthorKey = manifestTemplate.author ?? 'app.author'
const appVersionKey = manifestTemplate.version ?? 'app.version'
document.documentElement.lang = i18n.locale
document.title = i18n.t(appTitleKey)
if (tabViewPwaSession) {
  document.documentElement.classList.remove('theme-light', 'theme-dark')
  const dark = tabViewPwaSession.Theme === 'Dark' || tabViewPwaSession.Theme === 'Default' && window.matchMedia('(prefers-color-scheme: dark)').matches
  document.documentElement.classList.add(dark ? 'theme-dark' : 'theme-light')
}
const tabViewPwaChromeColor = tabViewPwaSession ? syncPwaWindowChrome(window) : undefined

// The manifest is served from a blob URL, so root-relative values would be
// resolved against the blob and rejected by browsers. Resolve every URL
// against the page URL before serializing the manifest.
const resolveManifestUrl = (value: string) => new URL(value, window.location.href).href
const manifestIconUrls: Record<string, string> = {
  '@app-icon': appIconUrl,
  '@app-icon-180': appIcon180Url,
  '@app-icon-192': appIcon192Url,
  '@app-icon-512': appIcon512Url
}

const appScope = resolveManifestUrl(import.meta.env.BASE_URL)
const resolvedManifest = {
  ...manifestTemplate,
  ...(tabViewPwaChromeColor ? { theme_color: tabViewPwaChromeColor, background_color: tabViewPwaChromeColor } : {}),
  name: i18n.t(manifestResources.name ?? appTitleKey),
  short_name: i18n.t(manifestResources.shortName ?? 'app.shortTitle'),
  author: i18n.t(appAuthorKey),
  version: i18n.t(appVersionKey),
  start_url: appScope,
  id: appScope,
  scope: appScope,
  icons: manifestTemplate.icons.map((icon) => ({
    ...icon,
    src: resolveManifestUrl(manifestIconUrls[icon.src] ?? icon.src)
  }))
}

const manifestLink = document.createElement('link')
manifestLink.rel = 'manifest'
manifestLink.href = URL.createObjectURL(new Blob(
  [JSON.stringify(resolvedManifest)],
  { type: 'application/manifest+json' }
))
document.head.appendChild(manifestLink)

const app = windowSampleRecoveryFailure
  ? createApp((await import('./gallery/samples/SystemBackdrops/WindowSampleRecoveryPage.vue')).default, { context: windowSampleRecoveryFailure })
  : systemBackdropSampleSession
    ? createApp((await (
      systemBackdropSampleSession.Kind === 'TitleBarDragRegions' ? import('./gallery/samples/TitleBar/TitleBarDragRegionsWindow.vue')
        : systemBackdropSampleSession.Kind === 'TitleBarEndToEnd' ? import('./gallery/samples/TitleBar/TitleBarWindow.vue')
          : systemBackdropSampleSession.Kind === 'CreateMultipleWindows' ? import('./gallery/samples/MultipleWindows/MultipleWindowsSampleWindow.vue')
            : systemBackdropSampleSession.builtIn ? import('./gallery/samples/SystemBackdrops/SampleBuiltInSystemBackdropsWindow.vue')
              : import('./gallery/samples/SystemBackdrops/SampleSystemBackdropsWindow.vue')
    )).default, { handle: systemBackdropSampleSession.handle, allowedBackdrops: systemBackdropSampleSession.allowedBackdrops })
    : tabViewPwaSession
      ? createApp((await import('./gallery/samples/TabView/TabViewWindowingSamplePage.vue')).default)
      : createApp(App)
const tabViewPwaHost = createTabViewPwaHost({
  ClearLaunchQueryParameters: ['systemBackdropSample', 'systemBackdropSampleKind'],
  Window: window,
  BaseUrl: window.location.href,
  ApplicationScope: new URL(import.meta.env.BASE_URL, window.location.href).href,
  Locale: i18n.locale,
  Theme: () => document.documentElement.classList.contains('theme-dark') ? 'Dark' : 'Light'
})
const inkPen = (window as Window & { winUIOnWebInkPen?: InkHapticsHost }).winUIOnWebInkPen
if (inkPen) app.provide(inkHapticsHostKey, inkPen)
app.provide(tabViewHostAdapterKey, tabViewPwaHost.Adapter)
app.provide(tabViewPwaHostKey, tabViewPwaHost)
const galleryWindowBackdrop = shallowRef<ApplicationWindowBackdropConnection | null>(null)
app.provide(applicationWindowBackdropKey, galleryWindowBackdrop)
const multipleWindowManager = createMultipleWindowManager()
app.provide(multipleWindowManagerKey, multipleWindowManager)
const disposeMultipleWindows = (event: PageTransitionEvent) => {
  if (event.persisted) return
  window.removeEventListener('pagehide', disposeMultipleWindows)
  void multipleWindowManager.Dispose().catch(error => console.error(error))
}
window.addEventListener('pagehide', disposeMultipleWindows)
if (tabViewPwaSession) app.provide(tabViewPwaSessionKey, tabViewPwaSession)
const disposeTabViewPwaHost = (event: PageTransitionEvent) => {
  if (event.persisted) return
  window.removeEventListener('pagehide', disposeTabViewPwaHost)
  void tabViewPwaHost.Dispose()
}
window.addEventListener('pagehide', disposeTabViewPwaHost)
app.component('HomeHeaderTile.Source', HomeHeaderTile.Source)
if (!systemBackdropSampleBootstrap && !tabViewPwaSession) app.use(router)
app.use(WinUIOnWeb, { i18n })
app.component('HorizontalScrollContainer.Source', HorizontalScrollContainer.Source)
app.component('ControlExample', defineAsyncComponent(() => import('./components/ControlExample.vue')))
app.component('SampleCodePresenter', defineAsyncComponent(() => import('./components/SampleCodePresenter.vue')))
app.component('ControlExample.Example', ControlExampleExample)
app.component('ControlExample.Output', ControlExampleOutput)
app.component('ControlExample.Options', ControlExampleOptions)
app.component('ControlExample.Substitutions', ControlExampleSubstitutions)
app.component('ControlExampleSubstitution', ControlExampleSubstitution)
app.component('samplepages:SamplePage1', TabViewSamplePage1)
app.component('samplepages:SamplePage2', TabViewSamplePage2)
app.component('samplepages:SamplePage3', TabViewSamplePage3)
if (systemBackdropSampleSession) {
  const host = document.getElementById('app')!
  document.title = i18n.t(systemBackdropSampleSession.Kind === 'TitleBarDragRegions' ? 'sample.titlebar.drag-window-title' : systemBackdropSampleSession.Kind === 'TitleBarEndToEnd' ? 'sample.titlebar.end-window-title' : systemBackdropSampleSession.Kind === 'CreateMultipleWindows' ? 'sample.multiplewindows.child-window-title' : 'sample.systembackdrops.window-title')
  document.documentElement.style.height = '100%'
  document.documentElement.style.overflow = 'hidden'
  Object.assign(document.body.style, { margin: '0', width: '100%', height: '100%', overflow: 'hidden', background: 'transparent' })
  Object.assign(host.style, { width: '100%', height: '100%', minWidth: '0', minHeight: '0', overflow: 'auto', boxSizing: 'border-box' })
  host.className = 'win-system-backdrop-window-content win-theme-scope'
  // Child windows have their own live theme. Both normal content and body portals share it.
  const actualWindowTheme = shallowRef<'light' | 'dark'>('light')
  const unsubscribeWindowTheme = systemBackdropSampleSession.handle.Subscribe(state => {
    actualWindowTheme.value = state.Theme === 'Dark' ? 'dark' : 'light'
  })
  app.provide(xamlThemeKey, actualWindowTheme)
  app.provide('winuiTheme', actualWindowTheme)
  const sampleMountAbort = new AbortController()
  let sampleMounted = false
  let releaseTitleBarFrame: (() => void) | undefined
  let releasePwaChrome: (() => void) | undefined
  const detachSampleWindow = (event: PageTransitionEvent) => {
    if (event.persisted) return
    window.removeEventListener('pagehide', detachSampleWindow)
    sampleMountAbort.abort()
    unsubscribeWindowTheme()
    releasePwaChrome?.()
    if (sampleMounted) app.unmount()
    releaseTitleBarFrame?.()
    systemBackdropSampleSession.Detach?.()
  }
  window.addEventListener('pagehide', detachSampleWindow)
  const mountSample = () => {
    if (sampleMounted) return
    app.mount(host)
    sampleMounted = true
    releasePwaChrome = observePwaWindowChrome(window, host)
    systemBackdropSampleSession.Ready()
  }
  if (systemBackdropSampleSession.Kind === 'SystemBackdrops') mountSample()
  void systemBackdropSampleSession.handle.SetContentElement(host).then(async () => {
    const hasCustomTitleBar = true
    await configureTitleBarWindowHost(systemBackdropSampleSession.handle.TitleBarHost, {
      ExtendsContentIntoTitleBar: hasCustomTitleBar,
      PreferredHeightOption: 'Tall',
    }, sampleMountAbort.signal)
    if (sampleMountAbort.signal.aborted || systemBackdropSampleSession.handle.State.Status === 'Closed') return
    releaseTitleBarFrame = connectWindowTitleBarFrame(host, systemBackdropSampleSession.handle.TitleBarHost, hasCustomTitleBar)
    mountSample()

  }).catch(error => {
    if (sampleMountAbort.signal.aborted) return
    console.error(error)
    void systemBackdropSampleSession.handle.Close().catch(failure => console.error(failure))
  })
} else if (windowSampleRecoveryFailure) {
  const host = document.getElementById('app')!
  document.title = i18n.t(windowSampleRecoveryFailure.Kind === 'TitleBarDragRegions' ? 'sample.titlebar.drag-window-title' : windowSampleRecoveryFailure.Kind === 'TitleBarEndToEnd' ? 'sample.titlebar.end-window-title' : windowSampleRecoveryFailure.Kind === 'CreateMultipleWindows' ? 'sample.multiplewindows.child-window-title' : 'sample.systembackdrops.window-title')
  Object.assign(document.documentElement.style, { height: '100%', overflow: 'hidden' })
  Object.assign(document.body.style, { margin: '0', width: '100%', height: '100%', overflow: 'hidden' })
  Object.assign(host.style, { width: '100%', height: '100%', minWidth: '0', minHeight: '0', overflow: 'auto' })
  host.className = 'win-system-backdrop-window-content win-theme-scope'
  const dark = windowSampleRecoveryFailure.RequestedTheme === 'Dark' || windowSampleRecoveryFailure.RequestedTheme === 'Default' && window.matchMedia('(prefers-color-scheme: dark)').matches
  document.documentElement.classList.remove('theme-light', 'theme-dark')
  document.documentElement.classList.add(dark ? 'theme-dark' : 'theme-light')
  const releaseTitleBarFrame = connectWindowTitleBarFrame(host)
  app.mount(host)
  const stopChrome = observePwaWindowChrome(window, host)
  window.addEventListener('pagehide', () => { stopChrome(); app.unmount(); releaseTitleBarFrame() }, { once: true })
} else if (tabViewPwaSession) {
  const host = document.getElementById('app')!
  document.title = i18n.t('sample.tabview.window-title')
  document.documentElement.style.height = '100%'
  document.documentElement.style.overflow = 'hidden'
  Object.assign(document.body.style, { margin: '0', width: '100%', height: '100%', overflow: 'hidden' })
  Object.assign(host.style, { width: '100%', height: '100%', minWidth: '0', minHeight: '0', overflow: 'auto', boxSizing: 'border-box' })
  host.className = 'win-tab-view-pwa-window-content win-theme-scope'
  const releasePwaChrome = observePwaWindowChrome(window)
  app.mount(host)
  const disposeTabViewPwaWindow = (event: PageTransitionEvent) => {
    if (event.persisted) return
    window.removeEventListener('pagehide', disposeTabViewPwaWindow)
    releasePwaChrome()
    app.unmount()
  }
  window.addEventListener('pagehide', disposeTabViewPwaWindow)
} else {
  const galleryHost = document.getElementById('app')!
  const connectionAbort = new AbortController()
  let releaseTitleBarHost: (() => void) | undefined
  let galleryMounted = false
  const storedTheme = localStorage.getItem('winui-theme-setting')
  const theme = storedTheme === 'dark' ? 'Dark' : storedTheme === 'light' ? 'Light' : 'Default'
  const storedMaterial = localStorage.getItem('winui-material-setting')
  const material = galleryWindowMaterial(storedMaterial)
  // The first page is independently usable even when system procedures are slow.
  app.mount(galleryHost)
  galleryMounted = true
  void connectApplicationWindowBackdrop(galleryHost, { theme, material, signal: connectionAbort.signal, adapter: createGalleryBackdropAdapter() }).catch(error => {
    if (!connectionAbort.signal.aborted) console.error(error)
    return null
  }).then(async connection => {
    if (connectionAbort.signal.aborted) { void connection?.Dispose(); return }
    try { await configureTitleBarWindowHost(connection?.Handle.TitleBarHost, { ExtendsContentIntoTitleBar: true, PreferredHeightOption: 'Tall' }, connectionAbort.signal) }
    catch (error) { if (!connectionAbort.signal.aborted) console.error(error) }
    if (connectionAbort.signal.aborted) { void connection?.Dispose(); return }
    galleryWindowBackdrop.value = connection
    releaseTitleBarHost = connectWindowTitleBarFrame(galleryHost, connection?.Handle.TitleBarHost, false)
  }).finally(() => {
    if (connectionAbort.signal.aborted) return
    const startup = (window as Window & { galleryDesktopStartup?: { MaterialsReady?(): void } }).galleryDesktopStartup
    startup?.MaterialsReady?.()
  })
  const disposeGalleryWindow = (event: PageTransitionEvent) => {
    if (event.persisted) return
    window.removeEventListener('pagehide', disposeGalleryWindow)
    connectionAbort.abort()
    if (galleryMounted) app.unmount()
    releaseTitleBarHost?.()
    void galleryWindowBackdrop.value?.Dispose()
  }
  window.addEventListener('pagehide', disposeGalleryWindow)
}


}

