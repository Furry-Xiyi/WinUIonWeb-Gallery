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
