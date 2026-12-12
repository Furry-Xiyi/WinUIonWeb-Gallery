
import assert from 'node:assert/strict'
import { Clipboard, DataPackage, FileOpenPicker, FileSavePicker, FolderPicker, PickerLocationId, BadgeNotificationManager, ShowAppNotificationAsync } from 'winuionweb/system'
import { createMultipleWindowManager, createTabViewPwaHost, configureTitleBarWindowHost, connectApplicationWindowBackdrop } from 'winuionweb/windowing'
import * as api from 'winuionweb/api'
import * as root from 'winuionweb'

assert.equal(root.Clipboard, Clipboard)
assert.equal(typeof api.applicationWindowBackdropKey, 'symbol')
assert.equal(api.FileOpenPicker, FileOpenPicker)
for (const fn of [createMultipleWindowManager, createTabViewPwaHost, configureTitleBarWindowHost, connectApplicationWindowBackdrop, root.setUISettingsHostAdapter, root.createSlideNavigationTransitionInfo, root.XamlUICommand]) assert.equal(typeof fn, 'function')

const state = { text: '', folderOptions: null, fileOptions: null, saveOptions: null }
Object.defineProperty(globalThis, 'navigator', { configurable: true, value: { clipboard: {
  writeText: async text => { state.text = text },
  readText: async () => state.text,
} } })
const data = new DataPackage()
data.SetText('test text')
await Clipboard.SetContent(data)
assert.equal(await Clipboard.GetContent().GetTextAsync(), 'test text')
await Clipboard.Clear()
assert.equal(await Clipboard.GetContent().GetTextAsync(), '')

const fileHandle = { name: 'Test.txt' }
const folderHandle = { name: 'Test folder' }
globalThis.window = {
  showOpenFilePicker: async options => { state.fileOptions = options; return [fileHandle] },
  showDirectoryPicker: async options => { state.folderOptions = options; return folderHandle },
  showSaveFilePicker: async options => { state.saveOptions = options; return fileHandle },
}
const open = new FileOpenPicker()
open.SuggestedStartLocation = PickerLocationId.DocumentsLibrary
open.FileTypeChoices.set('Plain text', ['.txt'])
assert.deepEqual(await open.PickSingleFileAsync(), { Name: 'Test.txt', File: undefined, Handle: fileHandle })
assert.equal(state.fileOptions.startIn, 'documents')
assert.deepEqual(state.fileOptions.types, [{ description: 'Plain text', accept: { 'text/plain': ['.txt'] } }])
assert.equal((await open.PickMultipleFilesAsync()).length, 1)
assert(state.fileOptions.multiple)
const folder = new FolderPicker()
folder.SettingsIdentifier = 'test-folder'
assert.deepEqual(await folder.PickSingleFolderAsync(), { Name: 'Test folder', Handle: folderHandle })
assert.equal(state.folderOptions.id, 'test-folder')
const save = new FileSavePicker()
save.SuggestedFileName = 'Test'
save.DefaultFileExtension = '.txt'
assert.deepEqual(await save.PickSaveFileAsync(), { Name: 'Test.txt', Handle: fileHandle })
assert.equal(state.saveOptions.suggestedName, 'Test.txt')
for (const name of ['showOpenFilePicker', 'showDirectoryPicker', 'showSaveFilePicker']) {
  window[name] = async () => { throw new DOMException('Canceled', 'AbortError') }
}
assert.deepEqual(await open.PickMultipleFilesAsync(), [])
assert.equal(await open.PickSingleFileAsync(), null)
assert.equal(await folder.PickSingleFolderAsync(), null)
assert.equal(await save.PickSaveFileAsync(), null)
console.log('Installed npm public exports, exact WinUI member casing, clipboard, all picker methods and cancellation passed.')


assert.equal(root.BadgeNotificationManager, BadgeNotificationManager)
assert.equal(api.ShowAppNotificationAsync, ShowAppNotificationAsync)
assert.equal(BadgeNotificationManager.Current.IsSupported(), false)
assert.equal(await BadgeNotificationManager.Current.ClearBadge(), false)
await assert.rejects(BadgeNotificationManager.Current.SetBadgeAsCount(1.5), RangeError)
const badgeCalls = []
globalThis.isSecureContext = true
navigator.setAppBadge = async (...args) => { badgeCalls.push(args) }
navigator.clearAppBadge = async () => { badgeCalls.push('clear') }
assert.equal(BadgeNotificationManager.Current.IsSupported(), true)
assert.equal(await BadgeNotificationManager.Current.SetBadgeAsCount(5), true)
assert.equal(await BadgeNotificationManager.Current.SetBadgeAsDot(), true)
assert.equal(await BadgeNotificationManager.Current.SetBadgeAsCount(0), true)
assert.deepEqual(badgeCalls, [[5], [], 'clear'])

const appEvents = []
navigator.serviceWorker = { register() {} }
globalThis.Notification = { permission: 'default', requestPermission: async () => { appEvents.push('ask'); return 'default' } }
const getRegistration = async () => {
  appEvents.push('registered')
  return { showNotification: async (title, options) => { appEvents.push([title, options.data]) } }
}
const notification = { Title: 'Sample', LaunchUrl: '/gallery/#/appnotification' }
assert.equal(await ShowAppNotificationAsync(notification, getRegistration), 'PermissionRequired')
Notification.permission = 'denied'
assert.equal(await ShowAppNotificationAsync(notification, getRegistration), 'Denied')
assert.deepEqual(appEvents, ['ask'])
Notification.permission = 'granted'
assert.equal(await ShowAppNotificationAsync(notification, getRegistration), 'Shown')
assert.deepEqual(appEvents, ['ask', 'registered', ['Sample', { LaunchUrl: notification.LaunchUrl }]])
console.log('Shell public exports, badge count/dot/clear, and notification permission checks passed.')

const { createShellApi, BadgeNotificationGlyph } = await import('winuionweb/system')
assert.equal(root.createShellApi, createShellApi)
assert.equal(api.BadgeNotificationGlyph, BadgeNotificationGlyph)
assert.equal(Object.keys(BadgeNotificationGlyph).length, 13)

const nativeCalls = []
let listener
const shellCapabilities = {
  Notifications: true,
  NotificationFeatures: { HeroImage: true, Sound: true, Progress: true, Controls: true },
  Badges: true, BadgeDot: false, BadgeGlyphs: true, JumpList: true,
}
const host = {
  async GetCapabilities() { return shellCapabilities },
  async ShowNotification(payload) { nativeCalls.push(['notification', payload]); return true },
  async SetBadge(count) { nativeCalls.push(['count', count]); return true },
  async SetBadgeGlyph(glyph) { nativeCalls.push(['glyph', glyph]); return true },
  async ClearBadge() { nativeCalls.push(['clear']); return true },
  async SetJumpList(items) { nativeCalls.push(['tasks', items]); return true },
  async TakeNotificationSurvey() { return { Rating: 5, Comment: 'Great' } },
  SubscribeNotificationSurvey(onUpdate) { listener = onUpdate; return () => { listener = undefined } },
}
const native = createShellApi(host)
assert.deepEqual(await native.GetCapabilitiesAsync(), shellCapabilities)
const full = {
  Title: 'Native', Body: 'saved', Sound: 'Reminder', Image: 'asset.jpg',
  Progress: { Title: 'Copy', Status: 'Running', Value: 0.6 },
  Survey: { Placeholder: 'Comment', Submit: 'Send', Ratings: ['Great'] },
}
const tasks = [{ Title: 'Home', Route: '#/home' }]
assert.equal(await native.ShowAppNotificationAsync(full, () => { throw Error('Unexpected web fallback') }), 'Shown')
assert.equal(await native.SetBadgeAsCount(42), true)
assert.equal(await native.SetBadgeAsGlyph(BadgeNotificationGlyph.NewMessage), true)
assert.equal(await native.SetBadgeAsDot(), false)
assert.equal(await native.SetBadgeAsGlyph(BadgeNotificationGlyph.None), true)
assert.equal(await native.SetBadgeAsCount(0), true)
await assert.rejects(native.SetBadgeAsCount(0x100000000), RangeError)
await assert.rejects(native.SetBadgeAsGlyph('newMessage'), RangeError)
assert.equal(await native.SetJumpListAsync(tasks), true)
assert.equal(await native.SetJumpListAsync([]), true)
let updates = 0
const stop = native.SubscribeNotificationSurvey(() => updates++)
listener()
stop()
assert.equal(updates, 1)
assert.equal(listener, undefined)
assert.deepEqual(await native.TakeNotificationSurveyAsync(), { Rating: 5, Comment: 'Great' })
const partial = createShellApi({
  ...host, SetBadgeGlyph: undefined, SetJumpList: undefined,
  GetCapabilities: async () => ({ ...shellCapabilities, NotificationFeatures: undefined }),
})
assert.equal(await partial.SetBadgeAsGlyph(BadgeNotificationGlyph.Alert), false)
assert.equal(await partial.SetJumpListAsync(tasks), false)
assert.equal(await partial.ShowAppNotificationAsync(full, getRegistration), 'DesktopUnsupported')
assert.equal(await createShellApi({ ...host, ShowNotification: async () => false }).ShowAppNotificationAsync({Title: 'Failed'}), 'DesktopFailed')
assert.deepEqual(nativeCalls, [
  ['notification', full], ['count', 42], ['glyph', 'NewMessage'], ['clear'], ['clear'], ['tasks', tasks], ['tasks', []],
])
const browserShell = createShellApi()
assert.equal((await browserShell.GetCapabilitiesAsync()).BadgeGlyphs, false)
assert.equal(await browserShell.SetBadgeAsGlyph(BadgeNotificationGlyph.Alarm), false)
assert.equal(await browserShell.SetJumpListAsync(tasks), false)
assert.equal(await browserShell.ShowAppNotificationAsync(notification), 'Unsupported')
assert.equal(await browserShell.ShowAppNotificationAsync(notification, getRegistration), 'Shown')
assert.equal(await browserShell.SetBadgeAsDot(), true)
console.log('Packed native Shell API: host dispatch, capability gates, native glyphs, JumpList, survey cleanup, and browser fallback passed.')

const { getDesktopAcrylicBrushProfile, systemBackdropFallbackColor } = await import('winuionweb/windowing')
const baseAcrylic = { Type: 'DesktopAcrylic', Kind: 'Base' }
const thinAcrylic = { Type: 'DesktopAcrylic', Kind: 'Thin' }
assert.deepEqual(getDesktopAcrylicBrushProfile('Light', baseAcrylic), {
  TintColor: '#F3F3F3', TintOpacity: 0, LuminosityOpacity: .9, FallbackColor: '#EEEEEE',
})
assert.equal(getDesktopAcrylicBrushProfile('Dark', baseAcrylic).TintOpacity, .5)
assert.equal(getDesktopAcrylicBrushProfile('Light', thinAcrylic).LuminosityOpacity, .45)
assert.equal(systemBackdropFallbackColor('Dark', baseAcrylic), '#1C1C1C')
assert.equal(systemBackdropFallbackColor('Light', thinAcrylic), '#EEEEEE')
assert.equal(systemBackdropFallbackColor('Light', { ...baseAcrylic, FallbackColor: '#112233' }), '#112233')
assert.equal(systemBackdropFallbackColor('Light', { Type: 'Mica', Kind: 'Base' }), '#F3F3F3')
assert.equal(getDesktopAcrylicBrushProfile('Light', { ...thinAcrylic, TintOpacity: 5 }).TintOpacity, 1)
assert.equal(getDesktopAcrylicBrushProfile('Light', { ...thinAcrylic, LuminosityOpacity: NaN }).LuminosityOpacity, .45)
const { createAcrylicMaterialStyle } = await import('winuionweb/api')
for (const theme of ['Light', 'Dark']) {
  const source = createAcrylicMaterialStyle({ theme, source: 'Background', kind: 'Base' })
  const system = createAcrylicMaterialStyle({ theme, source: 'Background', kind: 'Base', variant: 'Base' })
  assert.equal(system['--acrylic-tint'], source['--acrylic-tint'])
  assert.equal(system['--acrylic-luminosity'], source['--acrylic-luminosity'])
  assert.equal(system['--acrylic-noise'], source['--acrylic-noise'])
  const thin = createAcrylicMaterialStyle({ theme, source: 'Background', kind: 'Base', variant: 'Thin' })
  const getAlpha = css => Number(css.split(',').at(-1).replace(')', '').trim())
  assert.ok(Math.abs(getAlpha(thin['--acrylic-luminosity']) - getAlpha(source['--acrylic-luminosity']) / 2) <= 1 / 255)
}
console.log('System Acrylic Base/Thin derives tint, luminosity, noise and fallback from the existing brush.')
