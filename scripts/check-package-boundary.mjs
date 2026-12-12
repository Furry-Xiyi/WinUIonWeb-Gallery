
import assert from 'node:assert/strict'
import { access, lstat, readFile, readdir } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = fileURLToPath(new URL('../', import.meta.url))
const installed = path.join(root, 'node_modules', 'winuionweb')
const manifest = JSON.parse(await readFile(path.join(installed, 'package.json'), 'utf8'))
assert.equal(manifest.name, 'winuionweb')
assert(!(await lstat(installed)).isSymbolicLink(), 'Gallery must install the packed npm artifact, not link the controls checkout')
for (const file of ['index', 'api', 'runtime', 'system', 'windowing'].flatMap(entry => [entry + '.js', 'types/' + entry + '.d.ts']).concat('style.css')) {
  await access(path.join(installed, 'dist-lib', file))
}
for (const directory of ['src/gallery', 'dist-lib/types/gallery', 'docs/reference']) {
  await assert.rejects(access(path.join(installed, directory)), { code: 'ENOENT' })
}

async function visit(directory) {
  for (const item of await readdir(directory, { withFileTypes: true })) {
    const full = path.join(directory, item.name)
    if (item.isDirectory()) await visit(full)
    else if (/\.(vue|[jt]s|css)$/.test(item.name)) {
      const source = await readFile(full, 'utf8')
      for (const [, specifier] of source.matchAll(/(?:\b(?:from|import)(?:\s*\(\s*)?\s*|@import\s*)['"]([^'"\n]+)['"]/g)) {
        if (!specifier.startsWith('.')) continue
        const target = path.resolve(path.dirname(full), specifier)
        const relative = path.relative(root, target)
        assert(!relative.startsWith('..') && !path.isAbsolute(relative), full + ' imports source outside Gallery: ' + specifier)
      }
    }
  }
}
await visit(path.join(root, 'src'))
console.log('Gallery uses an installed npm package; no cross-project source imports or Gallery sources in the tarball.')

