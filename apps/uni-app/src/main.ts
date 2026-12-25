import { createSSRApp } from 'vue'
import { container } from '@abp/core'
import { i18n } from './locale'
import '@wot-ui/ui/styles/theme/index.scss'
import App from './App.vue'
import { setupAuthInterceptors } from './interceptors'
import { setupAbpKernel } from './kernel'
import 'virtual:uno.css'

export function createApp() {
  setupAbpKernel(i18n)
  setupAuthInterceptors()
  const app = createSSRApp(App)
  app.use(i18n)
  // 为调试和 Options API 保留一个容器入口；Composition API 直接从 @abp/core 导入 container。
  app.config.globalProperties.$abp = container

  return { app }
}
