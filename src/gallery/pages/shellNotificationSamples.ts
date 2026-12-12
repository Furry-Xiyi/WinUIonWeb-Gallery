import appBasic from '../samples/AppNotification/AppNotificationBasicNotification.txt?raw'
import appLogo from '../samples/AppNotification/AppNotificationInformationalNotificationLogoCustom.txt?raw'
import appImage from '../samples/AppNotification/AppNotificationVisualNotificationHeroImage.txt?raw'
import appControls from '../samples/AppNotification/NotificationAppnotificationControls.txt?raw'
import appProgress from '../samples/AppNotification/AppNotificationNotificationProgressbar.txt?raw'
import badgeCount from '../samples/BadgeNotificationManager/BadgeNotificationManagerSettingBadgeNotificationsCount.txt?raw'
import badgeGlyph from '../samples/BadgeNotificationManager/BadgeNotificationManagerSettingBadgeNotificationsGlyph.txt?raw'

const sample = (path: string, raw: string) => ({
  path,
  xaml: raw.match(/^--- xaml\r?\n([\s\S]*?)(?=^--- |(?![\s\S]))/m)?.[1].trim() ?? '',
  csharp: raw.match(/^--- c#\r?\n([\s\S]*?)(?=^--- |(?![\s\S]))/m)?.[1].trim() ?? '',
})

export const appNotificationSamples = [
  ['AppNotificationBasicNotification', appBasic],
  ['AppNotificationInformationalNotificationLogoCustom', appLogo],
  ['AppNotificationVisualNotificationHeroImage', appImage],
  ['NotificationAppnotificationControls', appControls],
  ['AppNotificationNotificationProgressbar', appProgress],
].map(([name, raw]) => sample('AppNotification\\' + name + '.txt', raw!))

export const badgeNotificationSamples = [
  sample('BadgeNotificationManager\\BadgeNotificationManagerSettingBadgeNotificationsCount.txt', badgeCount),
  sample('BadgeNotificationManager\\BadgeNotificationManagerSettingBadgeNotificationsGlyph.txt', badgeGlyph),
]
