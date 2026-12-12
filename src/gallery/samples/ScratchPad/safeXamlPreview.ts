import { h, type Component, type VNode } from 'vue'
import { Border, Button, CheckBox, ColumnDefinition, RowDefinition, Ellipse, Grid, ProgressBar, ProgressRing, Rectangle, Slider, StackPanel, TextBlock, TextBox, ToggleSwitch, WrapPanel } from 'winuionweb'

const presentation = 'http://schemas.microsoft.com/winfx/2006/xaml/presentation'
const language = 'http://schemas.microsoft.com/winfx/2006/xaml'
const xmlns = 'http://www.w3.org/2000/xmlns/'

// Do not forward arbitrary attributes to the XAML runtime or DOM. That runtime is
// for trusted applications and can resolve bindings and handlers. Scratch Pad is not.
const sizes = 'Width Height MinWidth MinHeight MaxWidth MaxHeight Margin HorizontalAlignment VerticalAlignment Grid.Row Grid.Column Grid.RowSpan Grid.ColumnSpan Visibility Opacity'
const panel = 'Spacing Orientation Padding Background BorderBrush BorderThickness CornerRadius'
const text = 'Foreground FontSize FontWeight TextWrapping TextAlignment'
const controls = new Map<string, [Component, Set<string>]>()
function register(name: string, component: unknown, extras: string) {
  controls.set(name, [component as Component, new Set((sizes + ' ' + extras).trim().split(' '))])
}
register('StackPanel', StackPanel, panel)
register('WrapPanel', WrapPanel, panel + ' HorizontalSpacing VerticalSpacing')
register('Grid', Grid, panel + ' ColumnSpacing RowSpacing')
register('Grid.ColumnDefinitions', Grid.ColumnDefinitions, '')
register('Grid.RowDefinitions', Grid.RowDefinitions, '')
register('ColumnDefinition', ColumnDefinition, '')
register('RowDefinition', RowDefinition, '')
// Individual definitions are attached below so normal Grid measurement can read them.
register('Border', Border, panel)
register('Button', Button, 'Content IsEnabled Padding Background BorderBrush BorderThickness CornerRadius ' + text)
register('TextBlock', TextBlock, 'Text ' + text)
register('TextBox', TextBox, 'Text Header PlaceholderText IsReadOnly AcceptsReturn IsEnabled ' + text)
register('CheckBox', CheckBox, 'Content IsChecked IsEnabled')
register('ToggleSwitch', ToggleSwitch, 'Header OnContent OffContent IsOn IsEnabled')
register('Slider', Slider, 'Header Minimum Maximum Value StepFrequency Orientation IsEnabled')
register('ProgressBar', ProgressBar, 'Minimum Maximum Value IsIndeterminate Foreground Background')
register('ProgressRing', ProgressRing, 'IsActive IsIndeterminate Minimum Maximum Value Foreground')
for (const [name, component] of [['Rectangle', Rectangle], ['Ellipse', Ellipse]] as const)
  register(name, component, 'Fill Stroke StrokeThickness RadiusX RadiusY')

const bools = new Set('IsEnabled IsReadOnly AcceptsReturn IsOn IsChecked IsIndeterminate IsActive'.split(' '))
const brush = new Set('Background Foreground BorderBrush Fill Stroke'.split(' '))
const brushes = new Set('SystemAccentColor TextFillColorPrimaryBrush TextFillColorSecondaryBrush CardBackgroundFillColorDefaultBrush CardStrokeColorDefaultBrush SolidBackgroundFillColorBaseBrush ControlFillColorDefaultBrush ControlStrokeColorDefaultBrush'.split(' '))
const literals = new Set('Content Text Header PlaceholderText OnContent OffContent'.split(' '))
const enums: Record<string, RegExp> = {
  HorizontalAlignment: /^(Left|Center|Right|Stretch)$/, VerticalAlignment: /^(Top|Center|Bottom|Stretch)$/,
  Orientation: /^(Horizontal|Vertical)$/, Visibility: /^(Visible|Collapsed)$/,
  TextWrapping: /^(Wrap|NoWrap|WrapWholeWords)$/, TextAlignment: /^(Left|Right|Center|Justify|DetectFromContent)$/,
  FontWeight: /^(Thin|ExtraLight|Light|SemiLight|Normal|Medium|SemiBold|Bold|ExtraBold|Black|ExtraBlack)$/
}
const number = '[+-]?(?:[0-9]+(?:\\.[0-9]*)?|\\.[0-9]+)'
const numeric = new RegExp('^' + number + '$')
const numericList = new RegExp('^' + number + '(?:\\s*,\\s*' + number + '){0,3}$')

export class SafeXamlError extends Error {
  constructor(readonly reason: 'syntax' | 'unsupported' | 'limit', readonly detail = '') { super(detail) }
}

function propertyValue(name: string, raw: string): string | number | boolean {
  const value = raw.trim()
  const invalid = () => { throw new SafeXamlError('unsupported', name) }
  if (literals.has(name)) {
    if (value.startsWith('{')) return invalid()
    return raw
  }
  if (bools.has(name)) return /^(true|false)$/i.test(value) ? value.toLowerCase() === 'true' : invalid()
  if (brush.has(name)) {
    const resource = /^\{(?:ThemeResource|StaticResource) ([A-Za-z][A-Za-z0-9]*)\}$/.exec(value)
    return (resource && brushes.has(resource[1])) || /^#[\da-fA-F]{6}(?:[\da-fA-F]{2})?$/.test(value) || /^[a-zA-Z]{1,24}$/.test(value) ? value : invalid()
  }
  if (Object.hasOwn(enums, name)) return enums[name].test(value) ? value : invalid()
  if (name === 'Width' || name === 'Height') {
    if (/^([\d.]{1,7})?\*$|^Auto$/.test(value)) return value
  }
  if (['Margin', 'Padding', 'CornerRadius', 'BorderThickness'].includes(name) && numericList.test(value)) {
    const values = value.split(',').map(Number)
    if ([1, 2, 4].includes(values.length) && values.every(n => Math.abs(n) <= 4096)) return value
  }
  if (numeric.test(value) && Math.abs(Number(value)) <= 4096) return Number(value)
  return invalid()
}

export function parseSafeXaml(markup: string): VNode {
  if (markup.length > 32768) throw new SafeXamlError('limit')
  // No XML declarations, DTDs/entities, stylesheet PIs or external lookups.
  if (/<\s*(?:!\s*(?:DOCTYPE|ENTITY)\b|\?)/i.test(markup)) throw new SafeXamlError('unsupported', 'XML directive')
  const xml = new DOMParser().parseFromString('<Preview xmlns="' + presentation + '" xmlns:x="' + language + '">' + markup + '</Preview>', 'application/xml')
  const root = xml.documentElement
  if (root.localName !== 'Preview' || root.namespaceURI !== presentation || root.children.length !== 1 || [...root.childNodes].some(n => n.nodeType === 3 && n.textContent?.trim())) {
    throw new SafeXamlError('syntax')
  }
  let count = 0
  function toVNode(node: Element, depth: number): VNode {
    if (++count > 240 || depth > 24) throw new SafeXamlError('limit')
    const control = node.namespaceURI === presentation && !node.prefix && controls.get(node.localName)
    if (!control) throw new SafeXamlError('unsupported', node.tagName)
    const [component, allowed] = control
    const props: Record<string, string | number | boolean> = {}
    for (const attr of node.attributes) {
      if (attr.namespaceURI === xmlns && ((attr.name === 'xmlns' && attr.value === presentation) || (attr.name === 'xmlns:x' && attr.value === language))) continue
      if (attr.namespaceURI || !allowed.has(attr.name)) throw new SafeXamlError('unsupported', attr.name)
      props[attr.name] = propertyValue(attr.name, attr.value)
    }
    const rawText = [...node.childNodes].filter(n => n.nodeType === 3 || n.nodeType === 4).map(n => n.textContent).join('')
    if (rawText.trim()) {
      if (node.localName === 'TextBlock' && props.Text === undefined) props.Text = propertyValue('Text', rawText.trim())
      else if (['Button', 'CheckBox'].includes(node.localName) && props.Content === undefined) props.Content = propertyValue('Content', rawText.trim())
      else throw new SafeXamlError('unsupported', node.tagName + ' text')
    }
    const kids = [...node.children].map(child => toVNode(child, depth + 1))
    if (kids.length && !['Grid', 'StackPanel', 'WrapPanel', 'Border', 'Button', 'Grid.RowDefinitions', 'Grid.ColumnDefinitions'].includes(node.localName)) {
      throw new SafeXamlError('unsupported', node.tagName + ' content')
    }
    return h(component, props, kids.length ? { default: () => kids } : undefined)
  }
  return toVNode(root.children[0], 0)
}
