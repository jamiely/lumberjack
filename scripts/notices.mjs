import { cp, mkdir, readFile, readdir } from 'node:fs/promises'
import { join } from 'node:path'
import { fileURLToPath, URL } from 'node:url'

const source = fileURLToPath(new URL('../third-party-notices/', import.meta.url))
const runtimeFiles = ['LICENSE.electron.txt', 'LICENSES.chromium.html']

// Vite calls this after writing either Pages or desktop web output.
export async function copyWebNotices(outDir) {
  await cp(source, join(outDir, 'third-party-notices'), { recursive: true })
}

// macOS builder deletes the extracted runtime's root licenses when renaming
// Electron.app. Capture them BEFORE that step, inside the app that gets renamed.
export async function afterExtract({ appOutDir, electronPlatformName, packager }) {
  const mac = ['darwin', 'mas'].includes(electronPlatformName)
  const resources = mac
    ? join(appOutDir, packager.info.framework.distMacOsAppName, 'Contents', 'Resources')
    : join(appOutDir, 'resources')
  const destination = join(resources, 'third-party-notices')
  await mkdir(destination, { recursive: true })
  for (const name of runtimeFiles) {
    const from = join(appOutDir, mac && name === 'LICENSE.electron.txt' ? 'LICENSE' : name)
    if (!(await readFile(from)).length) throw new Error(`Empty target runtime notice: ${name}`)
    await cp(from, join(destination, name))
  }
}

export async function afterPack({ appOutDir, packager }) {
  const destination = join(packager.getResourcesDir(appOutDir), 'third-party-notices')
  for (const name of await readdir(source)) {
    const actual = await readFile(join(destination, name))
    if (!actual.equals(await readFile(join(source, name)))) {
      throw new Error(`Packaged notice differs: ${name}`)
    }
  }
  for (const name of runtimeFiles) {
    if (!(await readFile(join(destination, name))).length) {
      throw new Error(`Empty packaged runtime notice: ${name}`)
    }
  }
}
