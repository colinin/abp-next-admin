let pendingOAuthCallbackUrl: string | null = null

function readOAuthCallbackUrl(): string | null {
  if (typeof window === 'undefined') {
    return null
  }
  if (!/[?&](code|error)=/.test(window.location.search)) {
    return null
  }
  return window.location.href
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

/** 取出待处理的回调地址；读取后清空内存中的值。 */
export function takeOAuthCallbackUrl(): string | null {
  const callbackUrl = readOAuthCallbackUrl() ?? pendingOAuthCallbackUrl
  pendingOAuthCallbackUrl = null
  return callbackUrl
}

/** 清除浏览器地址栏中的 OAuth 回调参数。 */
export function clearOAuthQueryFromUrl(): void {
  if (typeof window === 'undefined' || !window.location.search) {
    return
  }
  window.history.replaceState(
    {},
    document.title,
    `${window.location.pathname}${window.location.hash}`,
  )
}
