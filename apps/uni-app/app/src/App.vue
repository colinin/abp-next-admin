<script setup lang="ts">
import { onLaunch } from '@dcloudio/uni-app'
import { ABP_CONFIG_STATE, ABP_SESSION_STATE, container } from '@abp/core'
import { LOGIN_PAGE, useAuth } from '@/hooks/useAuth'

const { rememberOAuthCallbackUrl, restoreSession } = useAuth()
const configState = container.resolve(ABP_CONFIG_STATE)
const sessionState = container.resolve(ABP_SESSION_STATE)

async function refreshStartupState(): Promise<void> {
  try {
    const language =
      sessionState.getLanguage() ||
      configState.getOne('localization')?.currentCulture?.cultureName ||
      uni.getLocale()
    await configState.refreshAppState(language || undefined)
  } catch (error) {
    console.warn('refresh startup state error: ', error)
  }
}

onLaunch(() => {
  void refreshStartupState()
  // OAuth 回调统一回到根路径，由登录页读取 code/state 并完成 token 交换。
  if (rememberOAuthCallbackUrl()) {
    uni.reLaunch({ url: LOGIN_PAGE })
    return
  }
  void restoreSession()
})
</script>
