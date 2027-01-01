import { existsSync, readFileSync, readdirSync } from 'node:fs'
import { createRequire } from 'node:module'
import { posix } from 'node:path'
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
 * 与 ABP 的 packages/* 工作区一致：每个 pack 都是独立包。
 * 开发直接解析源码，编辑后立即进入 Vite 模块图；生产构建仍解析 dist 产物。
 */
function discoverPackAliases(useSource: boolean): PackAlias[] {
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
    const entryFile = useSource ? 'src/public-api.ts' : 'dist/public-api.js'
    aliases.push({
      find: manifest.name,
      replacement: fileURLToPath(new URL(`${entry.name}/${entryFile}`, packagesDirectory)),
    })
  }
  return aliases
}

export default defineConfig(({ command }) => {
  const packAliases = discoverPackAliases(command === 'serve')

  return {
    plugins: [
      // uni-helper 的前置插件必须早于 @uni-helper/plugin-uni。
      UniManifest(),
      UniComponents({
        extensions: ['vue'],
        deep: true,
        directoryAsNamespace: false,
        dirs: 'app/src/components',
        dts: 'app/src/types/components.d.ts',
        resolvers: [WotResolver()],
      }),
      UniPages({
        exclude: ['**/components/**/**.*'],
        dir: 'app/src/pages',
        outDir: 'app/src',
        dts: 'app/src/types/uni-pages.d.ts',
        subPackages: [
          {
            dir: 'app/src/sub-pages',
            root: (dir) => posix.relative('app/src', dir),
          },
        ],
      }),
      // bundle-optimizer 需要读取 UniPages 生成的 pages.json，所以放在它后面。
      UniOptimization({
        enable: isMpWeixin,
        dts: { base: 'app/src/types' },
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
        dts: 'app/src/types/auto-import.d.ts',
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
        { find: '@', replacement: fileURLToPath(new URL('./app/src', import.meta.url)) },
        {
          find: '@img',
          replacement: fileURLToPath(new URL('./app/src/static/images', import.meta.url)),
        },
      ],
    },
    optimizeDeps: {
      // 工作区包由 Vite 直接从源码或构建产物解析；排除预构建避免缓存遮蔽新导出。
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
        // 开发直接加载 packages/*/src；忽略包产物，避免手动构建触发重复更新。
        ignored: ['**/.tmp/**', '**/coverage/**', '**/packages/*/dist/**', '**/native/**'],
      },
    },
  }
})
