import { isGalleryExampleAvailable } from '../utils/galleryMaterials';
import { getGalleryDesktopHost } from '../utils/desktopHost';
// 官方对应：WinUIGallery/Helpers/ControlInfoDataSource.cs + SampleSupport/Data/ControlInfoData.json（控件数据源）。
// Web 版用静态索引实现搜索。
import enUS from './Strings/en-US/Resources';
import zhCN from './Strings/zh-CN/Resources';
import enCatalog from './Strings/en-US/CatalogResources';
import zhCatalog from './Strings/zh-CN/CatalogResources';
import { type Locale } from 'winuionweb/runtime';

export interface SearchItem {
  tag: string;
  en: string;
  zh: string;
}

const LABEL_KEYS: Record<string, string> = {
  tableview: 'catalog.item.tableview.title',
  colors: 'catalog.item.colors.title',
  geometry: 'catalog.item.geometry.title',
  spacing: 'catalog.item.spacing.title',
  typography: 'catalog.item.typography.title',
  appnotification: 'catalog.item.appnotification.title',
  badgenotificationmanager: 'catalog.item.badgenotificationmanager.title',
  jumplist: 'catalog.item.jumplist.title',
  clipboard: 'catalog.item.clipboard.title',
  storagepickers: 'catalog.item.storagepickers.title',
  radiobutton: 'text.radiobuttons',
  rating: 'text.ratingcontrol',
  pagetransition: 'text.page-transition',
  captureelement: 'text.capture-element-camera',
  xamlresources: 'text.resources',
  xamlstyles: 'text.style',
  animatedicon: 'text.animated-icon',
  compactsizing: 'text.compact-sizing',
  iconelement: 'text.icon-element',
  radialgradientbrush: 'text.radial-gradient-brush',
  systembackdrops: 'text.system-backdrops',
  systembackdropelement: 'text.system-backdrop-element',
  themeshadow: 'text.theme-shadow'
};

const TAGS = [
  ...(getGalleryDesktopHost()?.Platform === 'win32' ? ['jumplist'] : []),
  'home', 'appnotification', 'badgenotificationmanager', 'clipboard', 'storagepickers', 'button', 'calendardatepicker', 'calendarview', 'datepicker',
  'dropdownbutton', 'hyperlinkbutton', 'repeatbutton', 'togglebutton',
  'splitbutton', 'togglesplitbutton', 'checkbox', 'colorpicker', 'combobox',
  'radiobutton', 'rating', 'slider', 'timepicker', 'toggleswitch', 'border',
  'canvas', 'expander', 'grid', 'pagetransition', 'parallaxview', 'relativepanel', 'scrollview',
  'scrollviewer', 'splitview', 'stackpanel', 'variablesizedwrapgrid', 'viewbox',
  'flipview', 'gridview', 'itemsrepeater', 'itemsview', 'listbox', 'listview',
  'pulltorefresh', 'tableview', 'treeview', 'pipspager', 'semanticzoom',
  'animatedvisualplayer', 'captureelement', 'image', 'mediaplayerelement',
  'personpicture', 'appbarbutton', 'appbarseparator', 'toggleappbarbutton', 'commandbar', 'contentdialog', 'commandbarflyout', 'flyout',
  'menubar', 'menuflyout', 'swipecontrol', 'standarduicommand',
  'xamluicommand', 'popup', 'teachingtip', 'tooltip', 'infobadge', 'infobar',
  'progressbar', 'progressring', 'breadcrumbbar', 'navigationview', 'pivot',
  'selectorbar', 'tabview', 'autosuggestbox', 'numberbox', 'passwordbox', 'richeditbox',
  'richtextblock', 'textbox', 'textblock', 'settings', 'xamlresources',
  'xamlstyles', 'geometry', 'iconography', 'spacing', 'typography', 'acrylic',
  'animatedicon', 'compactsizing', 'iconelement', 'line',
  'radialgradientbrush', 'systembackdrops', 'systembackdropelement', 'themeshadow', 'colors', 'createmultiplewindows', 'titlebar'
];

const resolveLabel = (resources: Record<string, string>, tag: string) => (
  resources[LABEL_KEYS[tag] ?? `text.${tag}`] ?? tag
);

const enLabels: Record<string, string> = { ...enCatalog, ...enUS };
const zhLabels: Record<string, string> = { ...zhCatalog, ...zhCN };
const searchTags: Record<string, readonly string[]> = {
  typography: ['font', 'type ramp', '字体', '字号'],
  geometry: ['corner radius', 'rounding', '圆角'],
  spacing: ['margin', 'padding', 'layout spacing', '边距', '内边距'],
  createmultiplewindows: ['multiple windows', 'new window', 'multi window'],
  appnotification: ['toast', 'notification center', '应用通知', '系统通知'],
  badgenotificationmanager: ['badge', 'taskbar', 'unread', '徽章', '角标'],
  clipboard: ['copy', 'paste', 'cut', '复制', '粘贴', '剪切'],
  storagepickers: ['file picker', 'folder picker', 'open file', 'save file', '文件选择', '文件夹', '文件选取器']
};

export const searchIndex: SearchItem[] = TAGS.filter(isGalleryExampleAvailable).map((tag) => ({
  tag,
  en: resolveLabel(enLabels, tag),
  zh: resolveLabel(zhLabels, tag)
}));

const makeCollator = (locale: Locale) => new Intl.Collator(
  locale === 'zh-CN' ? 'zh-CN-u-co-pinyin' : 'en-US',
  { sensitivity: 'base' }
);

export const searchAll = (query: string, locale: Locale): SearchItem[] => {
  const normalizedQuery = query.trim().toLowerCase();
  const collator = makeCollator(locale);
  const nameKey = locale === 'zh-CN' ? 'zh' : 'en';
  const compare = (a: SearchItem, b: SearchItem) => (
    collator.compare(a[nameKey], b[nameKey]) || a.tag.localeCompare(b.tag)
  );

  if (!normalizedQuery) return [...searchIndex].sort(compare);

  return searchIndex
    .filter((item) => (
      item.en.toLowerCase().includes(normalizedQuery) ||
      item.zh.toLowerCase().includes(normalizedQuery) ||
      item.tag.toLowerCase().includes(normalizedQuery) ||
      searchTags[item.tag]?.some(tag => tag.includes(normalizedQuery))
    ))
    .sort(compare);
};
