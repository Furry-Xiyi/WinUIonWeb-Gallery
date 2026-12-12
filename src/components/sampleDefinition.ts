/** These are bundled text assets, never fetched from user-provided URLs. */
const definitions = import.meta.glob<string>('../gallery/samples/**/*.txt', { query: '?raw', import: 'default' })
const empty = { xaml: '', cSharp: '' }
const cache = new Map<string, Promise<typeof empty>>()

export function loadSampleDefinition(path: string) {
  const key = '../gallery/samples/' + path.trim().replaceAll('\\', '/')
  const load = definitions[key]
  if (!load) return Promise.resolve(empty)
  const existing = cache.get(key)
  if (existing) return existing
  const result = load().then(text => {
    const lines = text.split(/^---[ \t]+(header|xaml|c#)[ \t]*\r?$/gim)
    const sample = { ...empty }
    for (let i = 1; i + 1 < lines.length; i += 2) {
      const kind = lines[i]?.toLowerCase()
      if (kind === 'xaml') sample.xaml = lines[i + 1]?.trim() ?? ''
      if (kind === 'c#') sample.cSharp = lines[i + 1]?.trim() ?? ''
    }
    return sample
  }).catch(() => {
    cache.delete(key)
    return empty
  })
  cache.set(key, result)
  return result
}
