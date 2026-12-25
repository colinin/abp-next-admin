import { onShow } from '@dcloudio/uni-app'
import { ref } from 'vue'

function hasPreviousPage(): boolean {
  return getCurrentPages().length > 1
}

/** 自定义 wd-navbar 的左上角返回按钮状态与点击处理。 */
export function useNavbarBack() {
  const canGoBack = ref(hasPreviousPage())

  onShow(() => {
    canGoBack.value = hasPreviousPage()
  })

  function goBack(): void {
    if (hasPreviousPage()) {
      void uni.navigateBack()
    }
  }

  return { canGoBack, goBack }
}
