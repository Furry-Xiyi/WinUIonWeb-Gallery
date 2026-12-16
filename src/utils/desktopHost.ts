import type { AppWindowSampleHost } from 'winuionweb/windowing'
import type { NativeShellHost } from 'winuionweb/system'

export interface GalleryDesktopHost extends NativeShellHost, AppWindowSampleHost {
  readonly Platform: 'win32' | 'darwin' | 'linux'
  SetTitleBarTheme?(dark: boolean): Promise<boolean>
}

export function getGalleryDesktopHost(): GalleryDesktopHost | undefined {
  if (typeof window === 'undefined') return undefined
  return (window as Window & { winUIOnWebDesktop?: GalleryDesktopHost }).winUIOnWebDesktop
}

/** Desktop samples receive a caption-only preload, separate from the Gallery host. */
export function hasGalleryWindowControls(): boolean {
  return typeof window !== 'undefined' && typeof (window as Window & {
    electronAPI?: { windowControls?: { ToggleMaximize?: unknown } }
  }).electronAPI?.windowControls?.ToggleMaximize === 'function'
}

export type GalleryCaptionHost = Pick<GalleryDesktopHost, 'Platform' | 'SetTitleBarTheme'>

/** A sample gets just its own caption theme bridge, not application IPC. */
export function getGalleryCaptionHost(): GalleryCaptionHost | undefined {
  if (typeof window === 'undefined') return undefined
  return getGalleryDesktopHost() ?? (window as Window & { winUIOnWebGalleryCaption?: GalleryCaptionHost }).winUIOnWebGalleryCaption
}

export const galleryTitleBarHeight = 'Tall' as const

export function galleryCaptionPolicy(host = getGalleryCaptionHost()) {
  return {
    visible: !host || host.Platform === 'win32',
    framework: host?.Platform === 'win32' ? 'Electron' as const : 'Tauri' as const,
  }
}