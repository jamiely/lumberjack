import { test } from 'node:test'
import { fileURLToPath, URL } from 'node:url'
import assert from 'node:assert/strict'
import { mkdtemp, mkdir, readFile, readdir, rm, writeFile, rename, cp } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { execFileSync } from 'node:child_process'
import { afterExtract, afterPack } from './notices.mjs'

const source = new URL('../third-party-notices/', import.meta.url)

test('production web build includes every complete source notice without npm on PATH', async () => {
  const { build } = JSON.parse(await readFile(new URL('../package.json', import.meta.url)))
  assert.equal(build.portable.artifactName, '${productName}-${version}-win-${arch}-portable.${ext}')
  assert.deepEqual(build.extraResources, [{ from: 'third-party-notices', to: 'third-party-notices' }])
  // npm is a .cmd shim on Windows, not an executable for execFileSync.
  // Invoke Vite's JS entry with this Node; an empty PATH guards the regression.
  const env = Object.fromEntries(Object.entries(process.env).filter(([key]) => key.toLowerCase() !== 'path'))
  execFileSync(process.execPath, [fileURLToPath(new URL('../node_modules/vite/bin/vite.js', import.meta.url)), 'build'], {
    stdio: 'pipe',
    env: { ...env, PATH: '', BUILD_TARGET: 'pages' }
  })
  for (const name of await readdir(source)) {
    assert.deepEqual(await readFile(new URL(`../dist/third-party-notices/${name}`, import.meta.url)),
      await readFile(new URL(name, source)))
  }
  for (const pkg of ['react', 'react-dom', 'scheduler']) {
    assert.deepEqual(await readFile(new URL('React-MIT.txt', source)),
      await readFile(new URL(`../node_modules/${pkg}/LICENSE`, import.meta.url)))
  }
})

test('Git checkout preserves exact notice bytes with Windows autocrlf enabled', async () => {
  const root = await mkdtemp(join(tmpdir(), 'lumberjack-notice-checkout-'))
  try {
    const names = await readdir(source)
    execFileSync('git', ['-c', 'core.autocrlf=true', 'checkout-index',
      `--prefix=${root.replaceAll('\\', '/')}/`, '--',
      ...names.map(name => `third-party-notices/${name}`)])
    for (const name of names) {
      assert.deepEqual(await readFile(join(root, 'third-party-notices', name)),
        await readFile(new URL(name, source)))
    }
  } finally {
    await rm(root, { recursive: true, force: true })
  }
})

for (const platform of ['darwin', 'win32', 'linux']) {
  test(`${platform}: preserve exact target notices, fail closed on missing runtime`, async () => {
    const root = await mkdtemp(join(tmpdir(), 'lumberjack-notices-'))
    try {
      const mac = platform === 'darwin'
      const initialResources = join(root, ...(mac ? ['Electron.app', 'Contents', 'Resources'] : ['resources']))
      const finalResources = join(root, ...(mac ? ['Lumberjack.app', 'Contents', 'Resources'] : ['resources']))
      const context = {
        appOutDir: root, electronPlatformName: platform,
        packager: { info: { framework: { distMacOsAppName: 'Electron.app' } },
          getResourcesDir: () => finalResources }
      }
      await mkdir(initialResources, { recursive: true })
      const mit = mac ? 'LICENSE' : 'LICENSE.electron.txt'
      await writeFile(join(root, mit), `target ${platform} MIT`)
      await assert.rejects(afterExtract(context), /ENOENT/)
      await writeFile(join(root, 'LICENSES.chromium.html'), `target ${platform} Chromium`)
      await afterExtract(context)
      if (mac) {
        await rm(join(root, mit))
        await rm(join(root, 'LICENSES.chromium.html'))
        await rename(join(root, 'Electron.app'), join(root, 'Lumberjack.app'))
      }
      const notices = join(finalResources, 'third-party-notices')
      await cp(source, notices, { recursive: true })
      await afterPack(context)
      assert.equal(await readFile(join(notices, 'LICENSE.electron.txt'), 'utf8'), `target ${platform} MIT`)
      assert.equal(await readFile(join(notices, 'LICENSES.chromium.html'), 'utf8'), `target ${platform} Chromium`)
      await rm(join(notices, 'LICENSES.chromium.html'))
      await assert.rejects(afterPack(context), /ENOENT/)
    } finally {
      await rm(root, { recursive: true, force: true })
    }
  })
}
