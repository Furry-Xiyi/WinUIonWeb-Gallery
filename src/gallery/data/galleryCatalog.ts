import { isGalleryExampleAvailable } from '../../utils/galleryMaterials';
import wrapPanelImage from '../../assets/GalleryWrapPanel.png';
import chartImage from '../../assets/GalleryChart.png';
import artAnnotatedScrollBar from '../../assets/GalleryAnnotatedScrollBar.png';
import artAnimationInterop from '../../assets/GalleryAnimationInterop.png';
import artConnectedAnimation from '../../assets/GalleryConnectedAnimation.png';
import artEasingFunction from '../../assets/GalleryEasingFunction.png';
import artImplicitTransition from '../../assets/GalleryImplicitTransition.png';
import artThemeTransition from '../../assets/GalleryThemeTransition.png';
import inkImage from '../../assets/GalleryInkToolbar.png';
import iconElementImage from '../../assets/GalleryIconElement.png';
import enUS from '../Strings/en-US/CatalogResources';
import appWindowImage from '../../assets/GalleryAppWindow.png';
import { getGalleryDesktopHost } from '../../utils/desktopHost';
import jumpListImage from '../../assets/GalleryJumpList.png';
import appNotificationImage from '../../assets/GalleryAppNotification.png';
import badgeNotificationImage from '../../assets/GalleryBadgeNotification.png';
import clipboardImage from '../../assets/GalleryClipboard.png';
import storagePickersImage from '../../assets/GalleryStoragePickers.png';

export type GalleryTranslator = (key: string) => string;

export interface GalleryItem {
  UniqueId: string;
  Title: string;
  Subtitle: string;
  ImagePath: string;
  IsNew: boolean;
  IsUpdated: boolean;
  Icon: string;
}

export interface GalleryGroup {
  UniqueId: string;
  SelectsOnInvoked?: boolean;
  UseSymbolIcons?: boolean;
  Title: string;
  Items: GalleryItem[];
  Icon: string;
}

export interface HomeHeaderTile {
  UniqueId: string;
  Title: string;
  Description: string;
  Link: string;
  Icon: string;
}

interface ItemDefinition {
  UniqueId: string;
  Image: string;
  Icon: string;
  IsNew: boolean;
  IsUpdated: boolean;
}

interface GroupDefinition {
  UniqueId: string;
  SelectsOnInvoked?: boolean;
  UseSymbolIcons?: boolean;
  Icon: string;
  Items: ItemDefinition[];
}

export const GALLERY_ASSET_ROOT = 'https://raw.githubusercontent.com/microsoft/WinUI-Gallery/main/WinUIGallery/Assets';
const galleryOfflineImages = import.meta.glob<string>('../../assets/gallery-offline/**/*.png', { eager: true, query: '?url', import: 'default' });
const offlineGalleryAssets = new Map(Object.entries(galleryOfflineImages).map(([path, url]) => [path.split('/gallery-offline/')[1]?.toLowerCase(), url]));
const offlineImage = (asset: string) => offlineGalleryAssets.get(asset.toLowerCase());
export const HOME_FAVORITES_IMAGE = offlineImage('ControlImages/RatingControl.png') ?? '';
export const CONTROL_IMAGE_FALLBACK = offlineImage('ControlImages/Placeholder.png') ?? '';
export const GITHUB_ICON_PATH = 'M48.854 0C21.839 0 0 22 0 49.217c0 21.756 13.993 40.172 33.405 46.69 2.427.49 3.316-1.059 3.316-2.362 0-1.141-.08-5.052-.08-9.127-13.59 2.934-16.42-5.867-16.42-5.867-2.184-5.704-5.42-7.17-5.42-7.17-4.448-3.015.324-3.015.324-3.015 4.934.326 7.523 5.052 7.523 5.052 4.367 7.496 11.404 5.378 14.235 4.074.404-3.178 1.699-5.378 3.074-6.6-10.839-1.141-22.243-5.378-22.243-24.283 0-5.378 1.94-9.778 5.014-13.2-.485-1.222-2.184-6.275.486-13.038 0 0 4.125-1.304 13.426 5.052a46.97 46.97 0 0 1 12.214-1.63c4.125 0 8.33.571 12.213 1.63 9.302-6.356 13.427-5.052 13.427-5.052 2.67 6.763.97 11.816.485 13.038 3.155 3.422 5.015 7.822 5.015 13.2 0 18.905-11.404 23.06-22.324 24.283 1.78 1.548 3.316 4.481 3.316 9.126 0 6.6-.08 11.897-.08 13.526 0 1.304.89 2.853 3.316 2.364 19.412-6.52 33.405-24.935 33.405-46.691C97.707 22 75.788 0 48.854 0z';

// Gallery groups can use different ordering for sidebar items and section cards.
const groupDefinitions: GroupDefinition[] = [
  {
    UniqueId: 'fundamentals',
    Icon: '\uE8F1',
    SelectsOnInvoked: false,
    UseSymbolIcons: true,
    Items: [
      { UniqueId: 'xamlresources', Image: 'CodeTagIcon.png', Icon: '', IsNew: false, IsUpdated: false },
      { UniqueId: 'xamlstyles', Image: 'CodeTagIcon.png', Icon: '', IsNew: false, IsUpdated: false },
      { UniqueId: 'binding', Image: 'CodeTagIcon.png', Icon: '', IsNew: false, IsUpdated: false },
      { UniqueId: 'templates', Image: 'CodeTagIcon.png', Icon: '', IsNew: true, IsUpdated: false },
      { UniqueId: 'customusercontrols', Image: 'CustomControls.png', Icon: '', IsNew: false, IsUpdated: false },
      { UniqueId: 'customxamlconditionals', Image: 'CodeTagIcon.png', Icon: '', IsNew: false, IsUpdated: false },
      { UniqueId: 'scratchpad', Image: 'ScratchPad.png', Icon: '', IsNew: false, IsUpdated: false },
    ]
  },
  {
    UniqueId: 'accessibility',
    Icon: '\uE776',
    SelectsOnInvoked: false,
    UseSymbolIcons: true,
    Items: [
      { UniqueId: 'accessibilityscreenreader', Image: 'Accessibility.png', Icon: '', IsNew: true, IsUpdated: false },
      { UniqueId: 'accessibilitykeyboard', Image: 'Accessibility.png', Icon: '', IsNew: false, IsUpdated: false },
      { UniqueId: 'accessibilitycolorcontrast', Image: 'Accessibility.png', Icon: '', IsNew: false, IsUpdated: false },
    ]
  },
  {
    UniqueId: 'buttons',
    Icon: '\uE73A',
    Items: [
      { UniqueId: 'button', Image: 'Button.png', Icon: '\uE71A', IsNew: false, IsUpdated: false },
      { UniqueId: 'dropdownbutton', Image: 'DropDownButton.png', Icon: '\uE70D', IsNew: false, IsUpdated: false },
      { UniqueId: 'hyperlinkbutton', Image: 'HyperlinkButton.png', Icon: '\uE71B', IsNew: false, IsUpdated: false },
      { UniqueId: 'repeatbutton', Image: 'RepeatButton.png', Icon: '\uE8AB', IsNew: false, IsUpdated: false },
      { UniqueId: 'togglebutton', Image: 'ToggleButton.png', Icon: '\uEF1F', IsNew: false, IsUpdated: false },
      { UniqueId: 'splitbutton', Image: 'SplitButton.png', Icon: '\uE90D', IsNew: false, IsUpdated: false },
      { UniqueId: 'togglesplitbutton', Image: 'ToggleSplitButton.png', Icon: '\uE90D', IsNew: false, IsUpdated: false },
      { UniqueId: 'checkbox', Image: 'Checkbox.png', Icon: '\uE73D', IsNew: false, IsUpdated: false },
      { UniqueId: 'colorpicker', Image: 'ColorPicker.png', Icon: '\uEF3C', IsNew: false, IsUpdated: false },
      { UniqueId: 'combobox', Image: 'ComboBox.png', Icon: '\uE7FB', IsNew: false, IsUpdated: false },
      { UniqueId: 'radiobutton', Image: 'RadioButton.png', Icon: '\uECCB', IsNew: false, IsUpdated: false },
      { UniqueId: 'rating', Image: 'RatingControl.png', Icon: '\uE734', IsNew: false, IsUpdated: false },
      { UniqueId: 'slider', Image: 'Slider.png', Icon: '\uE9E9', IsNew: false, IsUpdated: false },
      { UniqueId: 'toggleswitch', Image: 'ToggleSwitch.png', Icon: '\uF19F', IsNew: false, IsUpdated: false }
    ]
  },
  {
    UniqueId: 'collections',
    Icon: '\uE902',
    Items: [
      { UniqueId: 'flipview', Image: 'FlipView.png', Icon: '\uF1CB', IsNew: false, IsUpdated: false },
      { UniqueId: 'gridview', Image: 'GridView.png', Icon: '\uF0E2', IsNew: false, IsUpdated: false },
      { UniqueId: 'itemsrepeater', Image: 'ListView.png', Icon: '\uE8FD', IsNew: false, IsUpdated: false },
      { UniqueId: 'itemsview', Image: 'ItemsView.png', Icon: '\uF0E2', IsNew: false, IsUpdated: false },
      { UniqueId: 'listview', Image: 'ListView.png', Icon: '\uE8FD', IsNew: false, IsUpdated: false },
      { UniqueId: 'pulltorefresh', Image: 'PullToRefresh.png', Icon: '\uE72C', IsNew: false, IsUpdated: false },
      { UniqueId: 'tableview', Image: 'GridView.png', Icon: '\uE80A', IsNew: true, IsUpdated: false },
      { UniqueId: 'treeview', Image: 'TreeView.png', Icon: '\uED41', IsNew: false, IsUpdated: false }
    ]
  },
  {
    UniqueId: 'dateandtime',
    Icon: '\uEC92',
    Items: [
      { UniqueId: 'calendardatepicker', Image: 'CalendarDatePicker.png', Icon: '\uE787', IsNew: false, IsUpdated: false },
      { UniqueId: 'calendarview', Image: 'CalendarView.png', Icon: '\uF763', IsNew: false, IsUpdated: false },
      { UniqueId: 'datepicker', Image: 'DatePicker.png', Icon: '\uE8BF', IsNew: false, IsUpdated: false },
      { UniqueId: 'timepicker', Image: 'TimePicker.png', Icon: '\uE823', IsNew: false, IsUpdated: false }
    ]
  },
  {
    UniqueId: 'design',
    SelectsOnInvoked: false,
    UseSymbolIcons: true,
    Icon: '\uED5E',
    Items: [
      { UniqueId: 'colors', Image: 'ColorPaletteResources.png', Icon: '\uE790', IsNew: false, IsUpdated: false },
      { UniqueId: 'geometry', Image: 'Shape.png', Icon: '\uE799', IsNew: true, IsUpdated: false },
      { UniqueId: 'iconography', Image: 'IconElement.png', Icon: '\uE913', IsNew: false, IsUpdated: true },
      { UniqueId: 'spacing', Image: 'CompactSizing.png', Icon: '\uF0E2', IsNew: true, IsUpdated: false },
      { UniqueId: 'typography', Image: 'TextBlock.png', Icon: '\uE8D2', IsNew: true, IsUpdated: false }
    ]
  },
  {
    UniqueId: 'dialogsandflyouts',
    Icon: '\uE15F',
    Items: [
      { UniqueId: 'contentdialog', Image: 'ContentDialog.png', Icon: '\uE8F2', IsNew: false, IsUpdated: false },
      { UniqueId: 'flyout', Image: 'Flyout.png', Icon: '\uE8A8', IsNew: false, IsUpdated: false },
      { UniqueId: 'popup', Image: 'Popup.png', Icon: '\uE7C4', IsNew: true, IsUpdated: false },
      { UniqueId: 'teachingtip', Image: 'TeachingTip.png', Icon: '\uEC42', IsNew: false, IsUpdated: false }
    ]
  },
  {
    UniqueId: 'layout',
    Icon: '\uE8A1',
    Items: [
      { UniqueId: 'border', Image: 'Border.png', Icon: '\uE8A1', IsNew: false, IsUpdated: false },
      { UniqueId: 'canvas', Image: 'Canvas.png', Icon: '\uE7C3', IsNew: false, IsUpdated: false },
      { UniqueId: 'expander', Image: 'Expander.png', Icon: '\uE8C4', IsNew: false, IsUpdated: false },
      { UniqueId: 'grid', Image: 'Grid.png', Icon: '\uECA5', IsNew: false, IsUpdated: false },
      { UniqueId: 'layoutpanel', Image: 'LayoutPanel.png', Icon: '\uECA5', IsNew: false, IsUpdated: false },
      { UniqueId: 'relativepanel', Image: 'RelativePanel.png', Icon: '\uE8A1', IsNew: false, IsUpdated: false },
      { UniqueId: 'splitview', Image: 'SplitView.png', Icon: '\uE8BC', IsNew: false, IsUpdated: false },
      { UniqueId: 'stackpanel', Image: 'StackPanel.png', Icon: '\uE8FD', IsNew: false, IsUpdated: false },
      { UniqueId: 'variablesizedwrapgrid', Image: 'VariableSizedWrapGrid.png', Icon: '\uE8A9', IsNew: false, IsUpdated: false },
      { UniqueId: 'wrappanel', Image: 'WrapPanel.png', Icon: '\uE744', IsNew: true, IsUpdated: false },
      { UniqueId: 'viewbox', Image: 'Viewbox.png', Icon: '\uE8A7', IsNew: false, IsUpdated: false }
    ]
  },
  {
    UniqueId: 'media',
    Icon: '\uEA69',
    Items: [
      { UniqueId: 'chart', Image: 'Chart.png', Icon: '\uE9D9', IsNew: true, IsUpdated: false },
      { UniqueId: 'inkcanvas', Image: 'InkToolbar.png', Icon: '\uED5F', IsNew: true, IsUpdated: false },
      { UniqueId: 'captureelement', Image: 'CaptureElement.png', Icon: '\uE722', IsNew: true, IsUpdated: false },
      { UniqueId: 'image', Image: 'Image.png', Icon: '\uE8B9', IsNew: false, IsUpdated: false },
      { UniqueId: 'mediaplayerelement', Image: 'MediaPlayerElement.png', Icon: '\uE714', IsNew: false, IsUpdated: false },
      { UniqueId: 'personpicture', Image: 'PersonPicture.png', Icon: '\uE77B', IsNew: false, IsUpdated: false },
      { UniqueId: 'sound', Image: 'Sound.png', Icon: '\uE767', IsNew: true, IsUpdated: false }
    ]
  },
  {
    UniqueId: 'menusandtoolbars',
    Icon: '\uE74E',
    Items: [
      { UniqueId: 'appbarbutton', Image: 'AppBarButton.png', Icon: '\uE76F', IsNew: false, IsUpdated: false },
      { UniqueId: 'appbarseparator', Image: 'AppBarSeparator.png', Icon: '\uF464', IsNew: false, IsUpdated: false },
      { UniqueId: 'toggleappbarbutton', Image: 'AppBarToggleButton.png', Icon: '\uE76F', IsNew: false, IsUpdated: false },
      { UniqueId: 'commandbar', Image: 'CommandBar.png', Icon: '\uE76F', IsNew: false, IsUpdated: false },
      { UniqueId: 'commandbarflyout', Image: 'CommandBarFlyout.png', Icon: '\uF0E2', IsNew: false, IsUpdated: false },
      { UniqueId: 'menubar', Image: 'MenuBar.png', Icon: '\uE76F', IsNew: false, IsUpdated: false },
      { UniqueId: 'menuflyout', Image: 'MenuFlyout.png', Icon: '\uF0E2', IsNew: false, IsUpdated: false },
      { UniqueId: 'standarduicommand', Image: 'AppBarSeparator.png', Icon: '\uE756', IsNew: false, IsUpdated: false },
      { UniqueId: 'swipecontrol', Image: 'SwipeControl.png', Icon: '\uE927', IsNew: false, IsUpdated: false },
      { UniqueId: 'xamluicommand', Image: 'AppBarSeparator.png', Icon: '\uE756', IsNew: false, IsUpdated: false }
    ]
  },
  {
    UniqueId: 'motion',
    Icon: '\uE945',
    Items: [
      { UniqueId: 'xamlcompinterop', Image: 'AnimationInterop.png', Icon: '\uE8AB', IsNew: false, IsUpdated: false },
      { UniqueId: 'composition', Image: 'AnimationInterop.png', Icon: '\uE91B', IsNew: true, IsUpdated: false },
      { UniqueId: 'connectedanimation', Image: 'ConnectedAnimation.png', Icon: '\uE71B', IsNew: false, IsUpdated: false },
      { UniqueId: 'easingfunction', Image: 'EasingFunction.png', Icon: '\uE9D9', IsNew: false, IsUpdated: false },
      { UniqueId: 'implicittransition', Image: 'ImplicitTransition.png', Icon: '\uE8AB', IsNew: false, IsUpdated: false },
      { UniqueId: 'pagetransition', Image: 'PageTransition.png', Icon: '\uE8AB', IsNew: false, IsUpdated: false },
      { UniqueId: 'themetransition', Image: 'ThemeTransition.png', Icon: '\uE8AB', IsNew: false, IsUpdated: false },
      { UniqueId: 'parallaxview', Image: 'ParallaxView.png', Icon: '\uE7F4', IsNew: false, IsUpdated: false }
    ]
  },
  {
    UniqueId: 'navigation',
    Icon: '\uE700',
    Items: [
      { UniqueId: 'breadcrumbbar', Image: 'BreadcrumbBar.png', Icon: '\uE76C', IsNew: false, IsUpdated: false },
      { UniqueId: 'navigationview', Image: 'NavigationView.png', Icon: '\uE700', IsNew: false, IsUpdated: false },
      { UniqueId: 'pivot', Image: 'Pivot.png', Icon: '\uE8F9', IsNew: false, IsUpdated: false },
      { UniqueId: 'selectorbar', Image: 'Pivot.png', Icon: '\uE8AB', IsNew: true, IsUpdated: false },
      { UniqueId: 'tabview', Image: 'TabView.png', Icon: '\uE7EA', IsNew: false, IsUpdated: true }
    ]
  },
  {
    UniqueId: 'scrolling',
    Icon: '\uE174',
    Items: [
      { UniqueId: 'annotatedscrollbar', Image: 'AnnotatedScrollBar.png', Icon: '\uEC8F', IsNew: false, IsUpdated: false },
      { UniqueId: 'pipspager', Image: 'PipsPager.png', Icon: '\uE712', IsNew: false, IsUpdated: false },
      { UniqueId: 'pagercontrol', Image: 'PagerControl.png', Icon: '\uE712', IsNew: false, IsUpdated: false },
      { UniqueId: 'scrollview', Image: 'ScrollView.png', Icon: '\uECE7', IsNew: false, IsUpdated: false },
      { UniqueId: 'scrollviewer', Image: 'ScrollViewer.png', Icon: '\uEC8F', IsNew: false, IsUpdated: false },
      { UniqueId: 'semanticzoom', Image: 'SemanticZoom.png', Icon: '\uE773', IsNew: false, IsUpdated: false }
    ]
  },
  {
    UniqueId: 'shell',
    Icon: '\uE1E4',
    Items: [
      { UniqueId: 'appnotification', Image: 'AppNotification.png', Icon: '', IsNew: false, IsUpdated: false },
      { UniqueId: 'badgenotificationmanager', Image: 'BadgeNotification.png', Icon: '', IsNew: false, IsUpdated: false },
      { UniqueId: 'jumplist', Image: 'JumpList.png', Icon: '', IsNew: false, IsUpdated: false }
    ]
  },
  {
    UniqueId: 'statusandinfo',
    Icon: '\uE946',
    Items: [
      { UniqueId: 'infobadge', Image: 'InfoBadge.png', Icon: '\uEDAF', IsNew: false, IsUpdated: false },
      { UniqueId: 'infobar', Image: 'InfoBar.png', Icon: '\uF167', IsNew: false, IsUpdated: false },
      { UniqueId: 'progressbar', Image: 'ProgressBar.png', Icon: '\uE76F', IsNew: false, IsUpdated: false },
      { UniqueId: 'progressring', Image: 'ProgressRing.png', Icon: '\uF16A', IsNew: false, IsUpdated: false },
      { UniqueId: 'tooltip', Image: 'ToolTip.png', Icon: '\uE946', IsNew: false, IsUpdated: false }
    ]
  },
  {
    UniqueId: 'styles',
    Icon: '\uE790',
    Items: [
      { UniqueId: 'acrylic', Image: 'Acrylic.png', Icon: '\uE790', IsNew: false, IsUpdated: true },
      { UniqueId: 'animatedicon', Image: 'AnimatedIcon.png', Icon: '\uE768', IsNew: false, IsUpdated: false },
      { UniqueId: 'compactsizing', Image: 'CompactSizing.png', Icon: '\uE740', IsNew: false, IsUpdated: true },
      { UniqueId: 'iconelement', Image: 'IconElement.png', Icon: '\uE8B9', IsNew: false, IsUpdated: false },
      { UniqueId: 'line', Image: 'Line.png', Icon: '\uE921', IsNew: false, IsUpdated: false },
      { UniqueId: 'shape', Image: 'Shape.png', Icon: '\uEC87', IsNew: true, IsUpdated: false },
      { UniqueId: 'radialgradientbrush', Image: 'Canvas.png', Icon: '\uE790', IsNew: false, IsUpdated: false },
      { UniqueId: 'systembackdrops', Image: 'Acrylic.png', Icon: '\uE790', IsNew: false, IsUpdated: false },
      { UniqueId: 'systembackdropelement', Image: 'Acrylic.png', Icon: '\uE790', IsNew: true, IsUpdated: false },
      { UniqueId: 'themeshadow', Image: 'ThemeShadow.png', Icon: '\uE790', IsNew: true, IsUpdated: false }
    ]
  },
  {
    UniqueId: 'system',
    Icon: '\uE770',
    Items: [
      { UniqueId: 'clipboard', Image: 'Clipboard.png', Icon: '\uE77F', IsNew: false, IsUpdated: false },
      { UniqueId: 'storagepickers', Image: 'StoragePickers.png', Icon: '\uE8E5', IsNew: false, IsUpdated: true }
    ]
  },
  {
    UniqueId: 'text',
    Icon: '\uE8D2',
    Items: [
      { UniqueId: 'autosuggestbox', Image: 'AutoSuggestBox.png', Icon: '\uE721', IsNew: false, IsUpdated: false },
      { UniqueId: 'numberbox', Image: 'NumberBox.png', Icon: '\uF261', IsNew: false, IsUpdated: false },
      { UniqueId: 'passwordbox', Image: 'PasswordBox.png', Icon: '\uE7B3', IsNew: false, IsUpdated: false },
      { UniqueId: 'richeditbox', Image: 'RichEditBox.png', Icon: '\uE8D3', IsNew: false, IsUpdated: true },
      { UniqueId: 'richtextblock', Image: 'RichTextBlock.png', Icon: '\uE8D2', IsNew: false, IsUpdated: false },
      { UniqueId: 'textblock', Image: 'TextBlock.png', Icon: '\uE8E4', IsNew: false, IsUpdated: false },
      { UniqueId: 'textbox', Image: 'TextBox.png', Icon: '\uE8AC', IsNew: false, IsUpdated: false }
    ]
  },
  {
    UniqueId: 'windowing',
    Icon: '\uE7C4',
    Items: [
      { UniqueId: 'appwindow', Image: 'AppWindow.png', Icon: '\uE7C4', IsNew: false, IsUpdated: false },
      { UniqueId: 'appwindowtitlebar', Image: 'TitleBar.png', Icon: '\uE7C4', IsNew: true, IsUpdated: false },
      { UniqueId: 'createmultiplewindows', Image: 'AppWindow.png', Icon: '\uE8A7', IsNew: false, IsUpdated: false },
      { UniqueId: 'titlebar', Image: 'TitleBar.png', Icon: '\uE7C4', IsNew: false, IsUpdated: true }
    ]
  }
];

// Use the Gallery's Windowing illustration locally for both the nav item and card.
const bundledControlImages: Record<string, string> = { 'WrapPanel.png': wrapPanelImage, 'Chart.png': chartImage, 'AnnotatedScrollBar.png': artAnnotatedScrollBar, 'AnimationInterop.png': artAnimationInterop, 'ConnectedAnimation.png': artConnectedAnimation, 'EasingFunction.png': artEasingFunction, 'ImplicitTransition.png': artImplicitTransition, 'ThemeTransition.png': artThemeTransition, 'InkToolbar.png': inkImage, 'IconElement.png': iconElementImage, 'AppWindow.png': appWindowImage, 'AppNotification.png': appNotificationImage, 'BadgeNotification.png': badgeNotificationImage, 'JumpList.png': jumpListImage, 'Clipboard.png': clipboardImage, 'StoragePickers.png': storagePickersImage };

const englishResources: Record<string, string> = enUS;
const officialTitle = (item: GalleryItem) => englishResources[`catalog.item.${item.UniqueId}.title`] ?? item.UniqueId;
const compareItems = (left: GalleryItem, right: GalleryItem) => officialTitle(left).localeCompare(officialTitle(right), 'en-US');

export const getGalleryGroups = (t: GalleryTranslator, order: 'section' | 'navigation' = 'section'): GalleryGroup[] => groupDefinitions.map(group => {
  const items = group.Items.filter(item => isGalleryExampleAvailable(item.UniqueId)).map(item => ({
    UniqueId: item.UniqueId,
    Title: t(`catalog.item.${item.UniqueId}.title`),
    Subtitle: t(`catalog.item.${item.UniqueId}.subtitle`),
    ImagePath: bundledControlImages[item.Image] ?? offlineImage('ControlImages/' + item.Image) ?? CONTROL_IMAGE_FALLBACK,
    IsNew: item.IsNew,
    IsUpdated: item.IsUpdated,
    Icon: item.Icon
  }));
  // Official Gallery MainWindow uses BasicInput's catalog order for navigation;
  // SectionPage sorts its cards by title instead.
  if (order !== 'navigation' || !['buttons','layout','scrolling','fundamentals','accessibility'].includes(group.UniqueId)) items.sort(compareItems);
  return {
    UniqueId: group.UniqueId,
    SelectsOnInvoked: group.SelectsOnInvoked,
    UseSymbolIcons: group.UseSymbolIcons,
    Title: t(`catalog.group.${group.UniqueId}`),
    Icon: group.Icon,
    Items: items
  };
});

export const getGalleryItems = (t: GalleryTranslator): GalleryItem[] => getGalleryGroups(t)
  .flatMap(group => group.Items)
  .sort(compareItems);

/** All Controls follows the official catalog, excluding the Design guidance section. */
export const getAllControlItems = (t: GalleryTranslator): GalleryItem[] => getGalleryGroups(t)
  .filter(group => !['design','fundamentals','accessibility'].includes(group.UniqueId))
  .flatMap(group => group.Items)
  .sort(compareItems);

const headerTileDefinitions = [
  { UniqueId: 'github', Link: 'https://github.com/Furry-Xiyi/WinUIonWeb', Icon: 'GitHub' },
  { UniqueId: 'guidelines', Link: 'https://learn.microsoft.com/windows/apps/develop/', Icon: '\uE943' }
];

export const getHomeHeaderTiles = (t: GalleryTranslator): HomeHeaderTile[] => headerTileDefinitions.map(tile => ({
  ...tile,
  Title: t(`catalog.home.tile.${tile.UniqueId}.title`),
  Description: t(`catalog.home.tile.${tile.UniqueId}.description`)
}));
