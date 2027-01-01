import { LOGIN_PAGE, useAuth } from '@/hooks/useAuth'

/** 无需登录即可访问的页面：四个 tabBar 页面、设置页、关于页与登录页本身。 */
export const AUTH_ROUTE_WHITELIST: readonly string[] = [
  '/pages/home/index/index',
  '/pages/home/todo/index',
  '/pages/home/message/index',
  '/pages/home/mine/index',
  '/pages/public/about/index',
  '/pages/settings/index',
  LOGIN_PAGE,
]

const authRouteWhitelist = new Set(AUTH_ROUTE_WHITELIST)

interface RouteInterceptorArgs {
  readonly url?: string
  readonly [key: string]: unknown
}

export function normalizeRoutePath(url: string): string {
  const path = (url.split(/[?#]/)[0] ?? '').trim()
  if (!path) {
    return ''
  }
  const absolutePath = path.startsWith('/') ? path : `/${path}`
  return absolutePath.length > 1 ? absolutePath.replace(/\/+$/, '') : absolutePath
}

export function isAuthWhitelisted(url: string): boolean {
  return authRouteWhitelist.has(normalizeRoutePath(url))
}

/**
 * uni-app 的异步 invoke 不能像同步 invoke 那样返回 false 取消导航；
 * 未登录时改写目标地址为登录页，让 navigateTo / redirectTo 直接在目标地址完成跳转。
 */
async function checkRouteAuth(args: RouteInterceptorArgs): Promise<RouteInterceptorArgs> {
  const url = typeof args.url === 'string' ? args.url : ''
  if (isAuthWhitelisted(url)) {
    return args
  }
  const { restoreSession } = useAuth()
  const authenticated = await restoreSession()
  if (authenticated) {
    return args
  }
  return { ...args, url: LOGIN_PAGE }
}

let installed = false

/** 在 createApp() 启动时注册一次，拦截 navigateTo / redirectTo 两类导航。 */
export function setupAuthInterceptors(): void {
  if (installed) {
    return
  }
  installed = true
  uni.addInterceptor('navigateTo', { invoke: checkRouteAuth })
  uni.addInterceptor('redirectTo', { invoke: checkRouteAuth })
}
