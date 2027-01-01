import { onShow } from '@dcloudio/uni-app'
import { ref } from 'vue'

function resolvePagePath(): string {
  const pages = getCurrentPages()
  const current = pages[pages.length - 1]
  return current?.route ? `/${current.route}` : ''
}

/** 返回当前页面路由（带前导 `/`），并在页面再次展示时同步。 */
export function usePagePath() {
  const pagePath = ref(resolvePagePath())
  onShow(() => {
    pagePath.value = resolvePagePath()
  })
  return pagePath
}
