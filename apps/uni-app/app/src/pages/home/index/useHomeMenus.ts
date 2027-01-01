import { onShow } from '@dcloudio/uni-app'
import { ref, watch } from 'vue'
import { container } from '@abp/core'
import { ABP_MENU } from '@abp/platform'
import { useAuth } from '@/hooks/useAuth'
import { buildHomeMenuTabs, type HomeMenuTab } from './home-menu'
import { HOME_MOCK_MENUS } from './mock-menus'

export function useHomeMenus() {
  const menuService = container.resolve(ABP_MENU)
  const { isAuthenticated } = useAuth()
  const fallbackTabs = buildHomeMenuTabs(HOME_MOCK_MENUS)
  const tabs = ref<HomeMenuTab[]>(fallbackTabs)
  const activeTab = ref(tabs.value[0]?.id ?? '')
  let requestSequence = 0

  function applyTabs(nextTabs: HomeMenuTab[]): void {
    tabs.value = nextTabs
    if (!nextTabs.some(({ id }) => id === activeTab.value)) {
      activeTab.value = nextTabs[0]?.id ?? ''
    }
  }

  function useFallbackTabs(): void {
    requestSequence += 1
    applyTabs(fallbackTabs)
  }

  async function refresh(): Promise<void> {
    const currentRequest = ++requestSequence
    try {
      const result = await menuService.getCurrentUserMenus({ framework: 'uni-app' })
      if (currentRequest !== requestSequence) {
        return
      }
      const nextTabs = buildHomeMenuTabs(result.items ?? [])
      applyTabs(nextTabs.length > 0 ? nextTabs : fallbackTabs)
    } catch {
      // 当前暂无 uni-app 菜单配置时保留现有展示，首次进入使用模拟数据。
    }
  }

  watch(isAuthenticated, (authenticated) => {
    if (authenticated) {
      void refresh()
    } else {
      useFallbackTabs()
    }
  })
  onShow(() => {
    if (isAuthenticated.value) {
      void refresh()
    } else {
      useFallbackTabs()
    }
  })

  return {
    tabs,
    activeTab,
  }
}
