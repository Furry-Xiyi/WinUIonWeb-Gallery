import { createAcrylicInAppLayer, createAcrylicMaterialLayer, createAcrylicMaterialStyle, createAcrylicNoiseLayer } from 'winuionweb/api'
import {
  createBrowserSystemBackdropHostAdapter, createWallpaperMicaHostAdapter, getDesktopAcrylicBrushProfile, type MicaWallpaperFrame,
  type DesktopAcrylicBackdropConfig, type SystemBackdropCapabilities, type SystemBackdropHostAdapter, type SystemBackdropHostTarget,
} from 'winuionweb/windowing'

type NativeAcrylicProfile = { tint: number; tintAlpha: number; luminosityColor: number; luminosity: number }
const noiseLayers = new WeakMap<HTMLElement, ReturnType<typeof createAcrylicNoiseLayer>>()
const windowBrushes = new WeakMap<HTMLElement, ReturnType<typeof createAcrylicMaterialLayer>>()
const clearWindowBrush = (element: HTMLElement) => {
  windowBrushes.get(element)?.dispose()
  windowBrushes.delete(element)
  delete element.dataset.galleryWindowAcrylic
  delete element.dataset.galleryAcrylicOverlay
}
function paintWindowBrush(element: HTMLElement, theme: 'Light' | 'Dark', config: DesktopAcrylicBackdropConfig) {
  // DWM supplies the blur. Lower only the two overlay mix opacities by a fixed .25.
  const profile = getDesktopAcrylicBrushProfile(theme, config)
  const reduced = (value: number) => Math.max(0, value - .25)
  const style = getAcrylicBrushLayers(theme, { ...config,
    TintOpacity: reduced(profile.TintOpacity),
    LuminosityOpacity: reduced(profile.LuminosityOpacity),
  })
  const existing = windowBrushes.get(element)
  if (existing) existing.update(style)
  else windowBrushes.set(element, createAcrylicMaterialLayer(element, style))
  element.dataset.galleryWindowAcrylic = config.Kind
  element.dataset.galleryAcrylicOverlay = config.Kind
}
function clearAcrylicOverlay(element: HTMLElement) {
  noiseLayers.get(element)?.dispose()
  noiseLayers.delete(element)
  delete element.dataset.galleryAcrylicOverlay
}
function paintAcrylicOverlay(element: HTMLElement, kind: 'Base' | 'Thin') {
  element.dataset.galleryAcrylicOverlay = kind
  if (!noiseLayers.has(element)) noiseLayers.set(element, createAcrylicNoiseLayer(element, .02))
}

function getAcrylicBrushLayers(theme: 'Light' | 'Dark', config: DesktopAcrylicBackdropConfig) {
  return createAcrylicMaterialStyle({ theme, source: 'Background', kind: 'Base',
    variant: config.Kind, tintColor: config.TintColor, tintOpacity: config.TintOpacity,
    tintLuminosityOpacity: config.LuminosityOpacity, fallbackColor: config.FallbackColor }) as Record<string, string>
}
function getNativeBrushProfile(theme: 'Light' | 'Dark', config: DesktopAcrylicBackdropConfig): NativeAcrylicProfile | undefined {
  const layers = getAcrylicBrushLayers(theme, config)
  const color = (value: string | undefined) => {
    const rgba = value?.match(/^rgba\((\d+),\s*(\d+),\s*(\d+),\s*([\d.]+)\)$/)
    if (!rgba) return undefined
    return { rgb: Number(rgba[1]) * 65536 + Number(rgba[2]) * 256 + Number(rgba[3]), alpha: Math.round(Number(rgba[4]) * 255) }
  }
  const tint = color(layers['--acrylic-tint'])
  const light = color(layers['--acrylic-luminosity'])
  return tint && light ? { tint: tint.rgb, tintAlpha: tint.alpha, luminosityColor: light.rgb, luminosity: light.alpha } : undefined
}

type Material = 'none' | 'mica' | 'tabbed' | 'acrylic' | 'acrylic-thin'
interface DesktopBackdropBridge {
  IsSupported(): Promise<boolean>
  SupportsThin?(): Promise<boolean>
  SupportsRegion?(mode: 'mica' | 'acrylic'): Promise<boolean>
  ApplyRegion?(kind: number, shape: number[], profile: RegionProfile): Promise<boolean>
  ClearRegion?(): Promise<boolean>
  Apply(id: string | null, material: Material, theme: 'Light' | 'Dark', active?: boolean): Promise<boolean>
}
function bridgeFor(owner: Window | null | undefined): DesktopBackdropBridge | undefined {
  try { return (owner as (Window & { winUIOnWebBackdrop?: DesktopBackdropBridge }) | undefined)?.winUIOnWebBackdrop }
  catch { return undefined }
}
type WallpaperBridge = {
  CompositorMotion?: boolean
  Read(theme: 'Light' | 'Dark', revision?: string): Promise<(Omit<MicaWallpaperFrame, 'Image'> & { Image?: string }) | null>
  SubscribeGeometry?(listener: (geometry: NonNullable<MicaWallpaperFrame['Geometry']>) => void): () => void
  Subscribe(listener: () => void): () => void
  SupportsAcrylic?: () => Promise<boolean>
  ApplyAcrylic?: (kind: 'none' | 'Base' | 'Thin', theme: 'Light' | 'Dark', active: boolean) => Promise<boolean>
}
function wallpaperBridgeFor(owner?: Window | null): WallpaperBridge | undefined {
  try { return (owner as (Window & { winUIOnWebMicaWallpaper?: WallpaperBridge }) | undefined)?.winUIOnWebMicaWallpaper }
  catch { return undefined }
}
const cachedWallpaper = new WeakMap<Document, Map<'Light' | 'Dark', { time: number; cached?: MicaWallpaperFrame; pending?: Promise<MicaWallpaperFrame | null> }>>()
function readWallpaper(owner: Window, theme: 'Light' | 'Dark') {
  const bridge = wallpaperBridgeFor(owner)
  if (!bridge) return Promise.resolve(null)
  const document = owner.document
  let variants = cachedWallpaper.get(document)
  if (!variants) cachedWallpaper.set(document, variants = new Map())
  const entry = variants.get(theme) ?? { time: 0 }
  variants.set(theme, entry)
  if (entry.pending) return entry.pending
  if (Date.now() - entry.time < 20) return Promise.resolve(entry.cached ?? null)
  entry.pending = bridge.Read(theme, entry.cached?.Revision).then(frame => {
    const image = frame?.Image ?? (frame?.Revision === entry.cached?.Revision ? entry.cached?.Image : undefined)
    entry.cached = frame && image ? { ...frame, Image: image } : undefined
    return entry.cached ?? null
  }).finally(() => { entry.time = Date.now(); entry.pending = undefined })
  return entry.pending
}
const supported: SystemBackdropCapabilities = {
  NativeSystemBackdrop: true,
  SupportedMaterials: ['Mica', 'DesktopAcrylic'],
  SupportedMicaKinds: ['Base', 'BaseAlt'],
  SupportedDesktopAcrylicKinds: ['Base'],
}

type RegionProfile = NativeAcrylicProfile
type Geometry = { coordinates: number[]; cutouts: [HTMLElement, string][] }

const shapePath = (left: number, top: number, right: number, bottom: number, radius: number) => {
  const r = Math.max(0, Math.min(radius, (right - left) / 2, (bottom - top) / 2))
  return `M${left+r} ${top} H${right-r} Q${right} ${top} ${right} ${top+r} V${bottom-r} Q${right} ${bottom} ${right-r} ${bottom} H${left+r} Q${left} ${bottom} ${left} ${bottom-r} V${top+r} Q${left} ${top} ${left+r} ${top} Z`
}

function geometryFor(element: HTMLElement): Geometry | null {
  const owner = element.ownerDocument.defaultView!
  const bounds = element.getBoundingClientRect()
  if (bounds.width < 1 || bounds.height < 1) return null
  const radius = Number.parseFloat(owner.getComputedStyle(element).borderTopLeftRadius) || 0
  let left = Math.max(0, bounds.left), top = Math.max(0, bounds.top)
  let right = Math.min(owner.innerWidth, bounds.right), bottom = Math.min(owner.innerHeight, bounds.bottom)
  const layers: { element: HTMLElement; box: DOMRect }[] = []
  for (let p = element.parentElement; p; p = p.parentElement) {
    const s = owner.getComputedStyle(p)
    const paints = p.matches('.example-display, .example-container, .win-nav-content')
    if (!paints && s.overflowX === 'visible' && s.overflowY === 'visible') continue
    const box = p.getBoundingClientRect()
    if (s.overflowX !== 'visible') { left = Math.max(left, box.left); right = Math.min(right, box.right) }
    if (s.overflowY !== 'visible') { top = Math.max(top, box.top); bottom = Math.min(bottom, box.bottom) }
    if (paints) layers.push({ element: p, box })
  }
  if (right - left < 1 || bottom - top < 1 || layers.length !== 3) return null
  const p = (v: number) => Math.round(v * owner.devicePixelRatio)
  const a = [p(bounds.left), p(bounds.top), p(bounds.width), p(bounds.height), p(radius)]
  return {
    coordinates: [...a, p(left-bounds.left), p(top-bounds.top), p(bounds.right-right), p(bounds.bottom-bottom)],
    cutouts: layers.map(({ element, box }) => [
      element, `path(evenodd, "M0 0 H${box.width} V${box.height} H0 Z ${shapePath(left-box.left, top-box.top, right-box.left, bottom-box.top, radius)}")`,
    ]),
  }
}

/** Only the three background fills get a cutout. Content and the parent window keep their own material. */
function createNativeBackdropRegion(element: HTMLElement, bridge: DesktopBackdropBridge) {
  const owner = element.ownerDocument.defaultView!
  let layers = new Set<HTMLElement>()
  let frame = 0, generation = 0, previous = '', inFlight = false
  let requested: { mode: number; profile: RegionProfile; acrylic?: 'Base' | 'Thin' } | null = null
  const clearPaint = () => {
    for (const layer of layers) { layer.style.removeProperty('--GalleryNativeRegionHole'); delete layer.dataset.galleryNativeRegionHole }
    layers.clear()
    delete element.dataset.galleryNativeSystemRegion
    clearAcrylicOverlay(element)
  }
  const clear = () => {
    generation++
    requested = null
    previous = ''
    owner.cancelAnimationFrame(frame)
    frame = 0
    clearPaint()
    return bridge.ClearRegion?.()
  }
  async function render() {
    if (!requested || !element.isConnected || inFlight) return true
    const geometry = geometryFor(element)
    const key = geometry ? JSON.stringify([requested, geometry.coordinates, geometry.cutouts.map(([, shape]) => shape)]) : 'hidden'
    if (key === previous || inFlight) return true
    if (!geometry) {
      previous = key
      clearPaint()
      await bridge.ClearRegion?.()
      return true
    }
    const revision = generation, settings = requested
    inFlight = true
    try {
      const applied = await bridge.ApplyRegion?.(settings.mode, geometry.coordinates, settings.profile)
      if (revision !== generation) {
        if (!requested) void bridge.ClearRegion?.()
        return true
      }
      if (!applied) { clearPaint(); return false }
      previous = key
      for (const [layer, cutout] of geometry.cutouts) {
        layer.style.setProperty('--GalleryNativeRegionHole', cutout)
        layer.dataset.galleryNativeRegionHole = 'true'
        layers.add(layer)
      }
      element.dataset.galleryNativeSystemRegion = settings.acrylic ? 'acrylic' : 'mica'
      if (settings.acrylic) paintAcrylicOverlay(element, settings.acrylic)
      else clearAcrylicOverlay(element)
      return true
    } catch { clearPaint(); return false }
    finally { inFlight = false }
  }
  const updateGeometry = () => {
    frame = 0
    if (!requested || !element.isConnected) return
    void render()
    frame = owner.requestAnimationFrame(updateGeometry)
  }
  return {
    clear,
    async paint(mode: number, profile: RegionProfile, acrylic?: 'Base' | 'Thin') {
      generation++
      requested = { mode, profile, acrylic }
      const result = await render()
      if (!result) { await clear(); return false }
      if (!frame) frame = owner.requestAnimationFrame(updateGeometry)
      return true
    },
  }
}

/** The inline demo paints only its element. It never changes the main HWND. */
function createSurfacePreview(element: HTMLElement) {
  let brush: ReturnType<typeof createAcrylicInAppLayer> | undefined
  return (mode: Material, theme: 'Light' | 'Dark') => {
    if (mode === 'acrylic' || mode === 'acrylic-thin') {
      const style = createAcrylicMaterialStyle({ theme, source: 'InApp', kind: 'Base', variant: mode === 'acrylic-thin' ? 'Thin' : 'Base' })
      if (brush) brush.update(style)
      else brush = createAcrylicInAppLayer(element, style)
    } else {
      brush?.dispose()
      brush = undefined
    }
    if (mode === 'none') {
      delete element.dataset.galleryBackdropPreview
      delete element.dataset.galleryBackdropTheme
    } else {
      element.dataset.galleryBackdropPreview = mode
      element.dataset.galleryBackdropTheme = theme.toLowerCase()
    }
  }
}

export function createGalleryBackdropAdapter(owner: Window = window, inlinePreview = false): SystemBackdropHostAdapter | undefined {
  const browser = createBrowserSystemBackdropHostAdapter(owner)
  if (!bridgeFor(owner)) {
    if (!wallpaperBridgeFor(owner)) return undefined
    // A popup starts as about:blank and gains its trusted preload only at
    // the final Gallery document. Keep its existing window/handle but attach
    // both wallpaper subscriptions to the newly bound Content document.
    const contentChanged = new WeakMap<SystemBackdropHostTarget, Set<() => void>>()
    const trackContent = (target: SystemBackdropHostTarget) => {
      const listeners = new Set<() => void>()
      contentChanged.set(target, listeners)
      const bind = target.SetContentElement?.bind(target)
      target.SetContentElement = element => {
        bind?.(element)
        for (const rebind of listeners) rebind()
      }
      return target
    }
    const subscribeDocument = (target: SystemBackdropHostTarget, subscribe: (host: Window) => (() => void) | undefined) => {
      const listeners = contentChanged.get(target)
      let previous: Document | undefined
      let stop: (() => void) | undefined
      const rebind = () => {
        const document = target.Content.ownerDocument
        if (previous === document) return
        previous = document
        try { stop?.() } catch { /* The original preload context may already be gone. */ }
        stop = subscribe(document.defaultView ?? owner)
      }
      listeners?.add(rebind)
      rebind()
      return () => { listeners?.delete(rebind); try { stop?.() } catch { /* This document has gone away. */ } }
    }
    const platformAdapter: SystemBackdropHostAdapter = {
      ...browser,
      async CreateWindow(options) { return trackContent(await browser.CreateWindow(options)) },
      async AttachWindow(element, options) { return trackContent(await browser.AttachWindow!(element, options)) },
      async GetCapabilities(target) {
        const bridge = wallpaperBridgeFor(target.Window)
        if (target.Kind === 'Window' && await bridge?.SupportsAcrylic?.()) {
          return { NativeSystemBackdrop: true, SupportedMaterials: ['DesktopAcrylic'], SupportedDesktopAcrylicKinds: ['Base', 'Thin'] }
        }
        return browser.GetCapabilities(target)
      },
      async ApplyBackdrop(target, backdrop, policy) {
        const bridge = wallpaperBridgeFor(target.Window)
        if (target.Kind !== 'Window' || !bridge?.ApplyAcrylic) return backdrop === null
        if (backdrop && backdrop.Type !== 'DesktopAcrylic') return false
        const ready = !!backdrop && policy.IsInputActive && policy.IsTransparencyEnabled && !policy.IsHighContrast && !policy.IsEnergySaverEnabled
        const applied = await bridge.ApplyAcrylic(backdrop?.Kind ?? 'none', policy.Theme, ready)
        if (applied && ready && backdrop) paintWindowBrush(target.Content, policy.Theme, backdrop)
        else clearWindowBrush(target.Content)
        return applied
      },
    }
    return createWallpaperMicaHostAdapter(platformAdapter, {
      CompositorMotion: wallpaperBridgeFor(owner)?.CompositorMotion === true,
      Read: (target, theme) => readWallpaper(target.Content.ownerDocument.defaultView ?? owner, theme),
      SubscribeGeometry: (target, notify) => subscribeDocument(target, host => wallpaperBridgeFor(host)?.SubscribeGeometry?.(notify)),
      Subscribe: (target, notify) => subscribeDocument(target, host => {
        const bridge = wallpaperBridgeFor(host)
        if (!bridge) return undefined
        const detach = bridge.Subscribe(notify)
        // Desktop switches and slideshow frames can change without window movement.
        const timer = owner.setInterval(notify, 3600)
        return () => { owner.clearInterval(timer); detach?.() }
      }),
    })
  }
  const nativeRegions = new WeakMap<SystemBackdropHostTarget, ReturnType<typeof createNativeBackdropRegion>>()
  const surfaces = new WeakMap<SystemBackdropHostTarget, ReturnType<typeof createSurfacePreview>>()
  return {
    ...browser,
    ConnectSurface: inlinePreview ? async element => {
      const target = await browser.ConnectSurface!(element)
      if (!element.closest('.backdrop-element-example, .color-gallery-page')) return target
      const bridge = bridgeFor(target.Window)
      if (element.closest('.backdrop-element-example')) {
        if (bridge?.ApplyRegion && bridge.ClearRegion && bridge.SupportsRegion &&
            globalThis.CSS?.supports('clip-path', 'path(evenodd, "M0 0 H5 V5 Z")')) {
          const region = createNativeBackdropRegion(element, bridge)
          const close = target.Close.bind(target)
          target.Close = async () => { await region.clear(); return close() }
          nativeRegions.set(target, region)
        }
        return target
      }
      const paint = createSurfacePreview(element)
      const close = target.Close.bind(target)
      target.Close = () => { paint('none', 'Light'); return close() }
      surfaces.set(target, paint)
      return target
    } : undefined,
    async GetCapabilities(target) {
      if (nativeRegions.has(target)) {
        const bridge = bridgeFor(target.Window)
        const modes = await Promise.all([bridge?.SupportsRegion?.('mica'),bridge?.SupportsRegion?.('acrylic')])
        const SupportedMaterials: SystemBackdropCapabilities['SupportedMaterials'] =
          [...(modes[0] ? ['Mica' as const] : []), ...(modes[1] ? ['DesktopAcrylic' as const] : [])]
        return { NativeSystemBackdrop: SupportedMaterials.length > 0, SupportedMaterials,
          SupportedMicaKinds: ['Base', 'BaseAlt'], SupportedDesktopAcrylicKinds: ['Base', 'Thin'] }
      }
      if (surfaces.has(target)) return { ...supported, NativeSystemBackdrop: false, PreviewSystemBackdrop: true }
      const bridge = bridgeFor(target.Window)
      if (target.Kind !== 'Window' || !bridge || !(await bridge.IsSupported())) return browser.GetCapabilities(target)
      return await bridge.SupportsThin?.() ? { ...supported, SupportedDesktopAcrylicKinds: ['Base', 'Thin'] } : supported
    },
    async ApplyBackdrop(target, backdrop, policy) {
      const material: Material = !backdrop ? 'none'
        : backdrop.Type === 'Mica' ? backdrop.Kind === 'BaseAlt' ? 'tabbed' : 'mica'
          : backdrop.Kind === 'Thin' ? 'acrylic-thin' : 'acrylic'
      const visible = policy.IsInputActive && !policy.IsHighContrast && policy.IsTransparencyEnabled && !policy.IsEnergySaverEnabled
      const region = nativeRegions.get(target)
      if (region) {
        if (!backdrop || !visible) { await region.clear(); return true }
        if (backdrop.Type === 'DesktopAcrylic') {
          const profile = getNativeBrushProfile(policy.Theme, backdrop)
          return profile ? region.paint(0, profile, backdrop.Kind) : false
        }
        const dark = policy.Theme === 'Dark'
        const alt = backdrop.Kind === 'BaseAlt'
        return region.paint(alt ? 2 : 1, {
          tint: dark ? (alt ? 0x0a0a0a : 0x202020) : (alt ? 0xdadada : 0xf3f3f3),
          tintAlpha: alt ? 188 : 204, luminosityColor: 0, luminosity: 0,
        })
      }
      const draw = surfaces.get(target)
      if (target.Kind === 'Surface') {
        draw?.(visible ? material : 'none', policy.Theme)
        return !!draw || backdrop === null
      }
      const bridge = bridgeFor(target.Window)
      if (!bridge) return backdrop === null
      const windowBody = target.Window?.document.getElementById('app')
      const applied = await bridge.Apply(null, material, policy.Theme, visible)
      if (windowBody) {
        if (applied && visible && backdrop?.Type === 'DesktopAcrylic') paintWindowBrush(windowBody, policy.Theme, backdrop)
        else clearWindowBrush(windowBody)
      }
      return applied
    },
  }
}
