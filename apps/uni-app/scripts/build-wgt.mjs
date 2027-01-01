import AdmZip from 'adm-zip'
import { existsSync, mkdirSync, readFileSync, rmSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const appDirectory = path.join(root, 'dist', 'app')
const manifestFile = path.join(appDirectory, 'manifest.json')

if (!existsSync(manifestFile)) {
  throw new Error('Missing dist/app/manifest.json. Run "pnpm build:app" first.')
}

const manifest = JSON.parse(readFileSync(manifestFile, 'utf8'))
const appId = typeof manifest.id === 'string' ? manifest.id : ''

if (!appId) {
  throw new Error('Cannot read appid from dist/app/manifest.json.')
}

const outputDirectory = path.join(root, 'dist', 'wgt')
const outputFile = path.join(outputDirectory, `${appId}.wgt`)

mkdirSync(outputDirectory, { recursive: true })
rmSync(outputFile, { force: true })

const zip = new AdmZip()
zip.addLocalFolder(appDirectory)
zip.writeZip(outputFile)

console.log(`[abp] WGT generated: ${path.relative(root, outputFile)}`)
