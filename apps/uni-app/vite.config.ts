import { existsSync, readFileSync, readdirSync } from 'node:fs'
import { createRequire } from 'node:module'
import { fileURLToPath, URL } from 'node:url'
import Uni from '@uni-helper/plugin-uni'
import { isMpWeixin } from '@uni-helper/uni-env'
import UniComponents from '@uni-helper/vite-plugin-uni-components'
import UniManifest from '@uni-helper/vite-plugin-uni-manifest'
import UniPages from '@uni-helper/vite-plugin-uni-pages'
import UniOptimization from '@uni-ku/bundle-optimizer'
import UniKuRoot from '@uni-ku/root'
import UnoCSS from 'unocss/vite'
import AutoImport from 'unplugin-auto-import/vite'
import { defineConfig } from 'vite'
import { WotResolver } from './wot-ui-resolver'

interface PackAlias {
  readonly find: string
  readonly replacement: string
}

interface PackManifest {
  readonly name: string
}

const moduleRequire = createRequire(import.meta.url)
const tsyringeEntry = moduleRequire.resolve('tsyringe/dist/esm2015/index.js')
const uniappAdapterEntry = moduleRequire.resolve(
  '@alova/adapter-uniapp/dist/alova-adapter-uniapp.esm.js',
)
const packagesDirectory = new URL('./packages/', import.meta.url)
const wotUiDirectory = fileURLToPath(
  new URL('./node_modules/@wot-ui/ui/', import.meta.url),
).replaceAll('\\', '/')

function isPackManifest(value: unknown): value is PackManifest {
  return (
    typeof value === 'object' && value !== null && 'name' in value && typeof value.name === 'string'
  )
}

/**
 * 与 ABP 的 packages/* 工作区一致：每个 pack 都是独立包，入口统一为 dist/public-api.js。
 * 开发与测试直接解析构建产物，这样 tsc watch 一写入新产物就会进入 Vite 的模块图。
 */
function discoverPackAliases(): PackAlias[] {
  const aliases: PackAlias[] = []
  for (const entry of readdirSync(packagesDirectory, { withFileTypes: true })) {
    if (!entry.isDirectory()) {
      continue
    }
    const manifestFile = new URL(`${entry.name}/package.json`, packagesDirectory)
    if (!existsSync(manifestFile)) {
      continue
    }
    const manifest: unknown = JSON.parse(readFileSync(manifestFile, 'utf8'))
    if (!isPackManifest(manifest) || !manifest.name.startsWith('@abp/')) {
      continue
    }
    aliases.push({
      find: manifest.name,
      replacement: fileURLToPath(new URL(`${entry.name}/dist/public-api.js`, packagesDirectory)),
    })
  }
  return aliases
}

const packAliases = discoverPackAliases()

export default defineConfig({
  plugins: [
    // uni-helper 的前置插件必须早于 @uni-helper/plugin-uni。
    UniManifest(),
    UniComponents({
      extensions: ['vue'],
      deep: true,
      directoryAsNamespace: false,
      dts: 'src/types/components.d.ts',
      resolvers: [WotResolver()],
    }),
    UniPages({
      exclude: ['**/components/**/**.*'],
      dts: 'src/types/uni-pages.d.ts',
    }),
    // bundle-optimizer 需要读取 UniPages 生成的 pages.json，所以放在它后面。
    UniOptimization({
      enable: isMpWeixin,
      dts: { base: 'src/types' },
      logger: false,
    }),
    // 放在所有可能修改 pages.json 的插件之后，由 App.ku.vue 包裹页面。
    UniKuRoot({
      excludePages: ['**/components/**/**.*'],
    }),
    Uni(),
    UnoCSS(),
    AutoImport({
      imports: ['vue', 'uni-app'],
      dts: 'src/types/auto-import.d.ts',
      vueTemplate: true,
    }),
  ],
  resolve: {
    // tsyringe 同时提供 CJS / ESM 入口，统一引用同一构建才能共享 @injectable 的元数据。
    dedupe: ['tsyringe', 'reflect-metadata', 'alova', '@alova/adapter-uniapp'],
    alias: [
      { find: 'tsyringe', replacement: tsyringeEntry },
      { find: '@alova/adapter-uniapp', replacement: uniappAdapterEntry },
      ...packAliases,
      // 子包中的组件与宿主共享同一份 Wot 源码，避免从子包局部 node_modules 解析后
      // 在微信小程序分包优化时生成非法的相对路径 chunkFileNames。
      { find: /^@wot-ui\/ui\/(.+)$/, replacement: `${wotUiDirectory}$1` },
      { find: '@', replacement: fileURLToPath(new URL('./src', import.meta.url)) },
      {
        find: '@img',
        replacement: fileURLToPath(new URL('./src/static/images', import.meta.url)),
      },
    ],
  },
  optimizeDeps: {
    // 工作区源码由 tsc 输出到 packages/*/dist；不要让旧预构建缓存遮蔽新导出。
    exclude: packAliases.map((alias) => alias.find),
  },
  css: {
    preprocessorOptions: {
      scss: {
        silenceDeprecations: ['legacy-js-api'],
      },
    },
  },
  server: {
    host: '0.0.0.0',
    port: 5173,
    strictPort: false,
    hmr: true,
    watch: {
      // packages/*/dist 必须保持被监听：它是 tsc watch 到 H5 HMR 的桥梁。
      ignored: ['**/.tmp/**', '**/coverage/**'],
    },
  },
})
