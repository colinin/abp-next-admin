import { createRequire } from 'node:module'
import { fileURLToPath } from 'node:url'
import vue from '@vitejs/plugin-vue'
import { defineConfig } from 'vitest/config'

const moduleRequire = createRequire(import.meta.url)

// tsyringe 没有 exports map，多个入口会得到不同的 typeInfo/instance 记录；
// 测试统一使用 ESM2015 版本，和浏览器构建保持一致。
const tsyringeEntry = moduleRequire.resolve('tsyringe/dist/esm2015/index.js')
// @alova/adapter-uniapp 的 CJS 入口在当前 Node 下不能直接调用，固定使用 ESM 构建。
const uniappAdapterEntry = moduleRequire.resolve(
  '@alova/adapter-uniapp/dist/alova-adapter-uniapp.esm.js',
)
const oauthIntegration = process.env.ABP_OAUTH_INTEGRATION === '1'

export default defineConfig({
  plugins: [vue()],
  css: {
    preprocessorOptions: {
      scss: {
        silenceDeprecations: ['legacy-js-api'],
      },
    },
  },
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./app/src', import.meta.url)),
      tsyringe: tsyringeEntry,
      '@alova/adapter-uniapp': uniappAdapterEntry,
    },
  },
  test: {
    environment: 'node',
    ...(oauthIntegration
      ? {
          include: ['packages/oauth/integration/**/*.integration.spec.ts'],
          testTimeout: 60_000,
          hookTimeout: 30_000,
        }
      : { include: ['packages/*/src/**/*.spec.ts', 'app/src/**/*.spec.ts'] }),
  },
})
