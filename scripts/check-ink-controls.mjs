import assert from 'node:assert/strict'
import { readFile, readdir } from 'node:fs/promises'
import { parse } from 'vue/compiler-sfc'

export async function assertComponentTemplate(url, primitives = []) {
  const file = await readFile(url, 'utf8')
  const { descriptor, errors } = parse(file, { filename: url.pathname })
  assert.deepEqual(errors, [], url.pathname)
  assert(descriptor.template?.ast, 'Missing template in ' + url.pathname)
  const allowed = new Set(['template', 'slot', ...primitives])
  function visit(node) {
    if (node.type === 1) {
      assert(/^[A-Z]/.test(node.tag) || allowed.has(node.tag),
        url.pathname + ':' + node.loc.start.line + ' uses <' + node.tag + '> instead of a library component')
      assert(!node.props.some(prop =>
        (prop.type === 6 && (prop.name === 'is' || prop.name === 'v-html')) ||
        (prop.type === 7 && (prop.name === 'html' || prop.name === 'bind' && prop.arg?.content === 'is'))
      ), 'Ink templates cannot substitute raw HTML')
    }
    if (Array.isArray(node.children)) node.children.forEach(visit)
  }
  visit(descriptor.template.ast)
}
await assertComponentTemplate(new URL('../src/gallery/pages/InkCanvasPage.vue', import.meta.url))
console.log('Ink Gallery uses library controls and Gallery example presenters, with no direct HTML.')
const htmlControls = 'a|audio|button|details|dialog|form|iframe|input|label|meter|option|progress|select|summary|textarea|video'
const tags = new RegExp('<(' + htmlControls + ')(?=[\\s/>])')
const factories = new RegExp('\\b(?:createElement|h)\\(\\s*[\'"](' + htmlControls + ')[\'"]')
async function checkGallerySources(directory) {
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    const url = new URL(encodeURIComponent(entry.name) + (entry.isDirectory() ? '/' : ''), directory)
    if (entry.isDirectory()) {
      await checkGallerySources(url)
    } else if (/\.(vue|[jt]sx?)$/.test(entry.name)) {
      const source = await readFile(url, 'utf8')
      const template = entry.name.endsWith('.vue') ? parse(source).descriptor.template?.content ?? '' : source
      const match = tags.exec(template) ?? factories.exec(source)
      assert(!match, url.pathname + ' creates a raw HTML ' + (match?.[1] ?? 'control') + '; use winuionweb')
    }
  }
}
await checkGallerySources(new URL('../src/', import.meta.url))
console.log('Gallery source has no direct browser UI controls.')