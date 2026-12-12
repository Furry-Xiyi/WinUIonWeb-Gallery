import { mkdir, mkdtemp, readFile, rename, rm } from 'node:fs/promises'
import { spawnSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import path from 'node:path'

const library = fileURLToPath(new URL('../../WinUIonWeb/', import.meta.url))
const npmCli = process.env.npm_execpath
if (!npmCli) throw new Error('Run this script with npm run pack:controls.')
const { name, version } = JSON.parse(await readFile(path.join(library, 'package.json'), 'utf8'))
const artifacts = path.join(library, 'artifacts')
await mkdir(artifacts, { recursive: true })
const staging = await mkdtemp(path.join(artifacts, 'pack-'))
try {
  const result = spawnSync(process.execPath, [npmCli, 'pack', '--pack-destination', staging, '--foreground-scripts'], { cwd: library, stdio: 'inherit' })
  if (result.error) throw result.error
  if (result.status !== 0) throw new Error('Control package build failed.')
  await rename(path.join(staging, name + '-' + version + '.tgz'), path.join(artifacts, 'winuionweb.tgz'))
} finally {
  // npm created at most one tarball; do not remove other local artifacts.
  await rm(path.join(staging, name + '-' + version + '.tgz'), { force: true })
  await (await import('node:fs/promises')).rmdir(staging)
}
