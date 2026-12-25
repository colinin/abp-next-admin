import { ABP_CONFIG_STATE, ABP_SESSION_STATE, container } from '@abp/core'
import { ABP_OAUTH } from '@abp/oauth'

export const LOGIN_PAGE = '/pages/public/login/index'
export const HOME_PAGE = '/pages/home/index/index'

let pendingOAuthCallbackUrl: string | null = null

/** H5 的 hash 路由下，OIDC 回调参数位于 window.location.search。 */
function readOAuthCallbackUrl(): string | null {
  let callbackUrl: string | null = null
  // #ifdef H5
  if (/[?&](code|error)=/.test(window.location.search)) {
    callbackUrl = window.location.href
  }
  // #endif
  return callbackUrl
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

/** 记住首次进入应用时的 OAuth 回调地址，跳到登录页后仍可处理。 */
export function rememberOAuthCallbackUrl(): boolean {
  const callbackUrl = readOAuthCallbackUrl()
  if (!callbackUrl) {
    return false
  }
  pendingOAuthCallbackUrl = callbackUrl
  return true
}

export function takeOAuthCallbackUrl(): string | null {
  const callbackUrl = readOAuthCallbackUrl() ?? pendingOAuthCallbackUrl
  pendingOAuthCallbackUrl = null
  return callbackUrl
}

export function clearOAuthQueryFromUrl(): void {
  // #ifdef H5
  if (window.location.search) {
    window.history.replaceState(
      {},
      document.title,
      `${window.location.pathname}${window.location.hash}`,
    )
  }
  // #endif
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
