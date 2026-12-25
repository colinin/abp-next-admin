<script setup lang="ts">
import { onLaunch } from '@dcloudio/uni-app'
import { ABP_CONFIG_STATE, ABP_SESSION_STATE, container } from '@abp/core'
import { LOGIN_PAGE, useAuth } from '@/hooks/useAuth'

const { rememberOAuthCallbackUrl, restoreSession } = useAuth()
const configState = container.resolve(ABP_CONFIG_STATE)
const sessionState = container.resolve(ABP_SESSION_STATE)

async function refreshStartupLocalization(): Promise<void> {
  const language =
    sessionState.getLanguage() ||
    configState.getOne('localization')?.currentCulture?.cultureName ||
    uni.getLocale()
  if (!language) {
    return
  }
  await configState.refreshLocalization(language).catch(() => {
    // 本地化资源加载失败不阻断应用启动。
  })
}

async function refreshStartupState(): Promise<void> {
  await configState.refreshAppState().catch(() => {
    // 应用程序配置加载失败不阻断应用启动。
  })
  await refreshStartupLocalization()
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
