const rawSamples = import.meta.glob<string>(['./ImplicitTransition/*.txt', './ThemeTransition/*.txt'], {
  query: '?raw', import: 'default', eager: true,
})

export function transitionSample(path: string) {
  const source = rawSamples['./' + path] ?? ''
  const sections = Object.fromEntries(Array.from(
    source.matchAll(/^--- (header|xaml|c#)\r?\n([\s\S]*?)(?=^--- |(?![\s\S]))/gm),
    result => [result[1], result[2]?.trim() ?? '']
  ))
  return { Xaml: sections.xaml ?? '', CSharp: sections['c#'] ?? '' }
}
