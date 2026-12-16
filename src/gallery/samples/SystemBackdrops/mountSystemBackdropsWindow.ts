import { createApp } from 'vue'
import SampleSystemBackdropsWindow from './SampleSystemBackdropsWindow.vue'
import SampleBuiltInSystemBackdropsWindow from './SampleBuiltInSystemBackdropsWindow.vue'
import { createI18n, i18nKey, type Locale } from 'winuionweb/runtime'
import enUS from '../../Strings/en-US/Resources'
import zhCN from '../../Strings/zh-CN/Resources'
import { attachSystemBackdropWindow, type SystemBackdropWindowHandle, type SystemBackdropTheme } from 'winuionweb/runtime'
import { toSystemBackdropConfig, type SystemBackdropConfig } from 'winuionweb/runtime'
import { galleryAcrylicEnabled } from '../../../utils/galleryMaterials'
import { createGalleryBackdropAdapter } from '../../../utils/windowsBackdrop'
import { connectWindowTitleBarFrame } from 'winuionweb/api'

export type SampleBackdropType = 'None' | 'Mica' | 'MicaAlt' | 'Acrylic' | 'AcrylicThin'
export interface SystemBackdropSampleSession {
  Kind?: 'SystemBackdrops' | 'TitleBarDragRegions' | 'TitleBarEndToEnd' | 'CreateMultipleWindows'
  handle: SystemBackdropWindowHandle
  builtIn?: boolean
  allowedBackdrops: SampleBackdropType[]
  locale: Locale
  Ready(): void
  IsReady?: boolean
  Detach?(): void
}
export interface WindowSampleRecoveryFailure {
  Kind: NonNullable<SystemBackdropSampleSession['Kind']>
  allowedBackdrops: SampleBackdropType[]
  locale: Locale
  RecoveryError: unknown
  RequestedTheme: SystemBackdropTheme
}
type SampleWindow = Window & { __winuiSystemBackdropSamples?: Map<string, SystemBackdropSampleSession> }

interface StoredSampleSession {
  Version: 1
  Id: string
  Kind: NonNullable<SystemBackdropSampleSession['Kind']>
  allowedBackdrops: SampleBackdropType[]
  locale: Locale
  HandleId: string | number
  builtIn?: boolean
  NativeAssociationToken?: string
  RequestedBackdrop: SystemBackdropConfig | null
  RequestedTheme: SystemBackdropTheme
  SampleState?: Record<string, unknown>
}
const storageKey = (id: string) => `WinUI.WindowSample.${id}`
const backdropTypes: readonly SampleBackdropType[] = ['None', 'Mica', 'MicaAlt', 'Acrylic', 'AcrylicThin']
function availableBackdrops(types: SampleBackdropType[]) {
  if (galleryAcrylicEnabled) return types
  const options = types.filter(type => type !== 'Acrylic' && type !== 'AcrylicThin')
  return options.some(type => type === 'Mica' || type === 'MicaAlt') ? options : ['Mica', 'MicaAlt', 'None'] as SampleBackdropType[]
}
const sampleKinds = ['SystemBackdrops', 'TitleBarDragRegions', 'TitleBarEndToEnd', 'CreateMultipleWindows'] as const
const readStoredSession = (owner: Window, id: string): StoredSampleSession | undefined => {
  try {
    const value = JSON.parse(owner.sessionStorage.getItem(storageKey(id)) ?? 'null') as StoredSampleSession | null
    if (value?.Version !== 1 || value.Id !== id || !sampleKinds.includes(value.Kind) || !Array.isArray(value.allowedBackdrops)) return undefined
    return { ...value, allowedBackdrops: value.allowedBackdrops.filter(type => backdropTypes.includes(type)), RequestedBackdrop: toSystemBackdropConfig(value.RequestedBackdrop), RequestedTheme: value.RequestedTheme === 'Dark' || value.RequestedTheme === 'Light' ? value.RequestedTheme : 'Default' }
  } catch { return undefined }
}
const writeStoredSession = (owner: Window, session: StoredSampleSession) => {
  try { owner.sessionStorage.setItem(storageKey(session.Id), JSON.stringify(session)) } catch { /* The explicit sample URL still preserves the window type when storage is disabled. */ }
}
const persistSession = (owner: Window, id: string, session: SystemBackdropSampleSession) => session.handle.Subscribe(state => {
  if (state.Status === 'Closed') return
  const previous = readStoredSession(owner, id)
  writeStoredSession(owner, {
    Version: 1, Id: id, Kind: session.Kind ?? 'SystemBackdrops', allowedBackdrops: session.allowedBackdrops, locale: session.locale,
    HandleId: session.handle.Id, builtIn: session.builtIn, NativeAssociationToken: session.handle.NativeAssociationToken,
    RequestedBackdrop: state.RequestedBackdrop, RequestedTheme: state.RequestedTheme, SampleState: previous?.SampleState,
  })
})

/** UI state lives with the sample window rather than its opener runtime. */
export const readWindowSampleState = <T extends Record<string, unknown>>(): Partial<T> => {
  const id = new URL(window.location.href).searchParams.get('systemBackdropSample')
  return id ? readStoredSession(window, id)?.SampleState as Partial<T> ?? {} : {}
}
export const writeWindowSampleState = (state: Record<string, unknown>) => {
  const id = new URL(window.location.href).searchParams.get('systemBackdropSample')
  const session = id ? readStoredSession(window, id) : undefined
  if (session) writeStoredSession(window, { ...session, SampleState: state })
}

export const readSystemBackdropSampleSession = async (): Promise<SystemBackdropSampleSession | WindowSampleRecoveryFailure | undefined> => {
  const id = new URL(window.location.href).searchParams.get('systemBackdropSample')
  if (!id) return undefined
  let session: SystemBackdropSampleSession | undefined
  try { session = (window.opener as SampleWindow | null)?.__winuiSystemBackdropSamples?.get(id) } catch { /* The sample can reconnect without a same-origin opener. */ }
  const childOwnsSoftBackdrop = !!(window as Window & { winUIOnWebMicaWallpaper?: unknown }).winUIOnWebMicaWallpaper &&
    (session?.Kind ?? 'SystemBackdrops') === 'SystemBackdrops'
  if (!session || session.handle.State.Status === 'Closed' || childOwnsSoftBackdrop || session.IsReady && (session.Kind ?? 'SystemBackdrops') === 'SystemBackdrops') {
    const url = new URL(window.location.href)
    const stored = readStoredSession(window, id)
    const queryKind = url.searchParams.get('systemBackdropSampleKind')
    const Kind = stored?.Kind ?? (sampleKinds.includes(queryKind as typeof sampleKinds[number]) ? queryKind as typeof sampleKinds[number] : 'SystemBackdrops')
    const originalBackdrops = stored?.allowedBackdrops ?? (url.searchParams.get('systemBackdropSampleBackdrops') ?? 'Mica,MicaAlt,Acrylic,None').split(',').filter((type): type is SampleBackdropType => backdropTypes.includes(type as SampleBackdropType))
    const allowedBackdrops = Kind === 'SystemBackdrops' ? availableBackdrops(originalBackdrops) : originalBackdrops
    const builtIn = stored?.builtIn ?? session?.builtIn ?? (url.searchParams.has('systemBackdropSampleBuiltIn')
      ? url.searchParams.get('systemBackdropSampleBuiltIn') === '1' : originalBackdrops.length === 4)
    const requested = stored?.RequestedBackdrop
    const restoredBackdrop = !galleryAcrylicEnabled && requested?.Type === 'DesktopAcrylic'
      ? { Type: 'Mica', Kind: 'Base' } as const : requested
    const locale = stored?.locale ?? (url.searchParams.get('systemBackdropSampleLocale') === 'zh-CN' ? 'zh-CN' : 'en-US')
    const stale = session && (session.IsReady || childOwnsSoftBackdrop) && Kind === 'SystemBackdrops' && session.handle.State.Status !== 'Closed' ? session.handle : undefined
    try {
      if (stale) {
        // The chrome is already the same actual window; abandon the blank
        // document's subscriptions, not the window. Its queued material work
        // must never prevent this renderer from mounting.
        const retiring = stale.Dispose().catch(error => console.warn(error))
        await Promise.race([retiring, new Promise(resolve => setTimeout(resolve, 240))])
      }
      const handle = await attachSystemBackdropWindow(document.getElementById('app')!, {
        adapter: Kind === 'SystemBackdrops' ? createGalleryBackdropAdapter() : undefined,
        id: stored?.HandleId ?? id, nativeAssociationToken: stored?.NativeAssociationToken,
        theme: stored?.RequestedTheme ?? stale?.State.RequestedTheme ?? 'Default',
        backdrop: stored ? restoredBackdrop : Kind === 'SystemBackdrops' && allowedBackdrops[0] === 'Acrylic' ? { Type: 'DesktopAcrylic', Kind: 'Base' } : { Type: 'Mica', Kind: 'Base' },
      })
      session = { Kind, handle, allowedBackdrops, builtIn, locale, Ready() {} }
    } catch (RecoveryError) { return { Kind, allowedBackdrops, locale, RecoveryError, RequestedTheme: stored?.RequestedTheme ?? 'Default' } }
    // A handle reconstructed in this document must be reattached after its
    // next reload: timers and callbacks in this runtime end at navigation.
  }
  const stop = persistSession(window, id, session)
  return { ...session, Detach: stop }
}

/** Load a separate runtime so popup controls and Teleport use their own document. */
export const mountWindowSampleSession = (_element: HTMLElement, handle: SystemBackdropWindowHandle, options: Pick<SystemBackdropSampleSession, 'Kind' | 'allowedBackdrops' | 'locale' | 'builtIn'>) => {
  if (handle.Window && handle.Window !== window) {
    const owner = window as SampleWindow
    const samples = owner.__winuiSystemBackdropSamples ??= new Map()
    const id = globalThis.crypto?.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(36).slice(2)}`
    let timeout: number | undefined = window.setTimeout(() => { samples.delete(id); void handle.Close() }, 30000)
    let stop = () => {}
    const session: SystemBackdropSampleSession = { handle, ...options, Ready: () => { session.IsReady = true; window.clearTimeout(timeout); timeout = undefined; stop() } }
    samples.set(id, session)
    stop = persistSession(handle.Window, id, session)
    const url = new URL(window.location.href)
    url.searchParams.set('systemBackdropSample', id)
    url.searchParams.set('systemBackdropSampleKind', options.Kind ?? 'SystemBackdrops')
    url.searchParams.set('systemBackdropSampleBackdrops', options.allowedBackdrops.join(','))
    if (options.builtIn != null) url.searchParams.set('systemBackdropSampleBuiltIn', options.builtIn ? '1' : '0')
    url.searchParams.set('systemBackdropSampleLocale', options.locale)
    url.hash = ''
    handle.Window.location.replace(url.href)
    return () => { window.clearTimeout(timeout); stop(); samples.delete(id) }
  }
  return undefined
}

export const mountSystemBackdropsWindow = (element: HTMLElement, handle: SystemBackdropWindowHandle, allowedBackdrops: SampleBackdropType[], locale: Locale = 'en-US', builtIn = false) => {
  allowedBackdrops = availableBackdrops(allowedBackdrops)
  const cleanup = mountWindowSampleSession(element, handle, { Kind: 'SystemBackdrops', allowedBackdrops, builtIn, locale })
  if (cleanup) return cleanup
  const app = createApp(builtIn ? SampleBuiltInSystemBackdropsWindow : SampleSystemBackdropsWindow, { handle, allowedBackdrops })
  app.provide(i18nKey, createI18n(locale, { 'en-US': enUS, 'zh-CN': zhCN }))
  const releaseTitleBarFrame = connectWindowTitleBarFrame(element, handle.TitleBarHost)
  app.mount(element)
  return () => { app.unmount(); releaseTitleBarFrame() }
}
