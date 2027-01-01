import { onShow } from '@dcloudio/uni-app'
import { ref, watch } from 'vue'
import { container } from '@abp/core'
import { ABP_USER_FAVORITE_MENU, type AbpUserFavoriteMenuDto } from '@abp/platform'
import { useAuth } from '@/hooks/useAuth'
import { HOME_MOCK_FAVORITES } from './mock-favorites'

function createFallbackFavorites(): AbpUserFavoriteMenuDto[] {
  return [...HOME_MOCK_FAVORITES]
}

export function useHomeFavorites() {
  const favoriteService = container.resolve(ABP_USER_FAVORITE_MENU)
  const { isAuthenticated } = useAuth()
  const favorites = ref<AbpUserFavoriteMenuDto[]>(createFallbackFavorites())
  let requestSequence = 0

  function useFallbackFavorites(): void {
    requestSequence += 1
    favorites.value = createFallbackFavorites()
  }

  async function refresh(): Promise<void> {
    const currentRequest = ++requestSequence
    try {
      const result = await favoriteService.getMyFavoriteMenuList({ framework: 'uni-app' })
      if (currentRequest !== requestSequence) {
        return
      }
      const items = result.items ?? []
      favorites.value = items.length > 0 ? items : createFallbackFavorites()
    } catch {
      // 当前暂无收藏配置时保留现有展示，首次进入使用模拟数据。
    }
  }

  watch(isAuthenticated, (authenticated) => {
    if (authenticated) {
      void refresh()
    } else {
      useFallbackFavorites()
    }
  })
  onShow(() => {
    if (isAuthenticated.value) {
      void refresh()
    } else {
      useFallbackFavorites()
    }
  })

  return {
    favorites,
  }
}
