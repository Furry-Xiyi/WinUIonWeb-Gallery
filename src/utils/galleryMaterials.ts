import { getGalleryCaptionHost } from './desktopHost'

export function isLinuxGallery() {
  const host = getGalleryCaptionHost()
  if (host) return host.Platform === 'linux'
  if (typeof navigator === 'undefined') return false
  const agent = navigator as Navigator & { userAgentData?: { platform?: string } }
  const platform = agent.userAgentData?.platform || agent.platform
  return /^Linux(?:$| )/i.test(platform) && !/Android|CrOS/i.test(agent.userAgent)
}

export const galleryAcrylicEnabled = !isLinuxGallery()
export const galleryMaterialOptions = galleryAcrylicEnabled
  ? ['mica', 'acrylic', 'acrylic-thin'] as const
  : ['mica', 'mica-alt'] as const

export function resolveGalleryMaterial(value: unknown) {
  return galleryMaterialOptions.find(option => option === value) ?? 'mica'
}

export function galleryWindowMaterial(value: unknown) {
  const material = resolveGalleryMaterial(value)
  return material === 'mica-alt' ? 'MicaAlt' : material === 'acrylic-thin' ? 'AcrylicThin' : material === 'acrylic' ? 'Acrylic' : 'Mica'
}

export const isGalleryExampleAvailable = (tag: string) => galleryAcrylicEnabled || tag !== 'acrylic'
