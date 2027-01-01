import { ABP_CONFIG_STATE, ABP_SESSION_STATE, container } from '@abp/core'
import {
  ABP_OAUTH,
  clearOAuthQueryFromUrl,
  rememberOAuthCallbackUrl,
  takeOAuthCallbackUrl,
} from '@abp/oauth'
import { HOME_PAGE, LOGIN_PAGE } from '@/router/routes'

export {
  clearOAuthQueryFromUrl,
  HOME_PAGE,
  LOGIN_PAGE,
  rememberOAuthCallbackUrl,
  takeOAuthCallbackUrl,
}

export function goToHome(): void {
  uni.switchTab({
    url: HOME_PAGE,
    fail: () => {
      uni.reLaunch({ url: HOME_PAGE })
    },
  })
}

export function goToLogin(): void {
  uni.navigateTo({ url: LOGIN_PAGE })
}

/**
 * OAuth 会话组合式函数：统一封装 OAuth 服务解析、会话恢复、登录 / 回调处理与登录页跳转。
 * 仅在函数执行时解析 container，可在应用启动、页面组件和路由拦截器中使用。
 */
export function useAuth() {
  const oauth = container.resolve(ABP_OAUTH)
  const configState = container.resolve(ABP_CONFIG_STATE)
  const sessionState = container.resolve(ABP_SESSION_STATE)

  async function restoreSession(): Promise<boolean> {
    try {
      await oauth.initialize()
    } catch {
      return false
    }
    return oauth.isAuthenticated
  }

  async function login(): Promise<void> {
    await oauth.login()
  }

  /** 完成授权码回调；仅返回有效且未过期的已登录状态。 */
  async function completeLogin(callbackUrl: string): Promise<boolean> {
    const user = await oauth.handleLoginCallback(callbackUrl)
    const loggedIn = Boolean(user && oauth.isAuthenticated)
    if (loggedIn) {
      await configState.refreshAppState(sessionState.getLanguage() || undefined)
    }
    return loggedIn
  }

  return {
    user: oauth.user$,
    isAuthenticated: oauth.isAuthenticated$,
    restoreSession,
    login,
    completeLogin,
    goToHome,
    goToLogin,
    rememberOAuthCallbackUrl,
    takeOAuthCallbackUrl,
    clearOAuthQueryFromUrl,
  }
}
