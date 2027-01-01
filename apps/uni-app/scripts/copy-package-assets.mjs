import { copyFileSync, existsSync, mkdirSync, readdirSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const packagesDirectory = path.join(root, 'packages')
const assetExtensions = new Set(['.css', '.scss', '.vue'])

function copyAssets(sourceDirectory, targetDirectory) {
  for (const entry of readdirSync(sourceDirectory, { withFileTypes: true })) {
    const source = path.join(sourceDirectory, entry.name)
    const target = path.join(targetDirectory, entry.name)
    if (entry.isDirectory()) {
      copyAssets(source, target)
      continue
    }
    if (!entry.isFile() || !assetExtensions.has(path.extname(entry.name))) {
      continue
    }
    mkdirSync(targetDirectory, { recursive: true })
    copyFileSync(source, target)
  }
}

for (const entry of readdirSync(packagesDirectory, { withFileTypes: true })) {
  if (!entry.isDirectory()) {
    continue
  }
  const sourceDirectory = path.join(packagesDirectory, entry.name, 'src')
  if (!existsSync(sourceDirectory)) {
    continue
  }
  copyAssets(sourceDirectory, path.join(packagesDirectory, entry.name, 'dist'))
}
