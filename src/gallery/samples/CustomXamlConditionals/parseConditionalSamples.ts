const presentation = 'http://schemas.microsoft.com/winfx/2006/xaml/presentation'

/** Only consumes the bundled Microsoft sample, never Scratch Pad input. */
export function parseConditionalSamples(source: string, flags: Readonly<Record<'NewExperience' | 'LegacyMode', boolean>>) {
  const xml = new DOMParser().parseFromString(source, 'application/xml')
  const namespaceActive = (ns: string | null) => {
    if (ns === null || ns === presentation) return true
    const match = /^http:\/\/schemas\.microsoft\.com\/winfx\/2006\/xaml\/presentation\?cond:FeatureFlagCondition\((NewExperience|LegacyMode)\)$/.exec(ns)
    return match ? flags[match[1] as keyof typeof flags] : false
  }
  const nodes = [...xml.getElementsByTagName('*')]
  const elements = new Set(nodes.filter(node => node.localName === 'InfoBar' && !!node.prefix && namespaceActive(node.namespaceURI)).map(node => node.getAttribute('Severity')))
  const button = nodes.find(node => node.localName === 'Button' && node.namespaceURI === presentation)
  const background = Array.from(button?.attributes ?? []).filter(attr => attr.localName === 'Background' && namespaceActive(attr.namespaceURI)).at(-1)?.value
  const setters = new Map(nodes.filter(node => node.localName === 'Setter' && namespaceActive(node.namespaceURI)).map(node => [node.getAttribute('Property'), node.getAttribute('Value')]))
  return { elements, background, fontWeight: setters.get('FontWeight') ?? undefined, fontSize: Number(setters.get('FontSize')) || 14 }
}
