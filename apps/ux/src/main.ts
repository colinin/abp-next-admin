import { createSSRApp } from 'vue'
import App from './App.vue'
import { abpApp } from './kernel'
import 'virtual:uno.css'

export function createApp() {
  const app = createSSRApp(App)
  // 为调试和 Options API 保留一个应用容器入口；Composition API 直接从 kernel 导入 abpApp。
  app.config.globalProperties.$abp = abpApp

  return { app }
}
