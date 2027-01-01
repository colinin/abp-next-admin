import { copyFileSync, existsSync, mkdirSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

// DCloud CLI 读取 Vite 配置之前就会访问 app/src/manifest.json 与 app/src/pages.json。
// 正常运行时它们由 UniManifest / UniPages 生成并忽略入库；在全新检出上，
// 这里先铺设最小种子，随后插件会用 *.config.ts 中的完整配置覆盖。
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const sourceDirectory = path.join(root, 'scripts/seeds')
const targetDirectory = path.join(root, 'app/src')

mkdirSync(targetDirectory, { recursive: true })

for (const name of ['manifest.json', 'pages.json']) {
  const target = path.join(targetDirectory, name)
  if (existsSync(target)) {
    continue
  }
  copyFileSync(path.join(sourceDirectory, name), target)
  console.log(`[abp] Seeded app/src/${name} from scripts/seeds/${name}.`)
}
