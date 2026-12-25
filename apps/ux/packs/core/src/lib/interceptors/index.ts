import type { InjectionToken } from 'tsyringe'
import type { AbpHttpInterceptor } from '../models/http.models'
import type { AbpProvider } from '../models/provider.models'
import { ABP_HTTP_INTERCEPTORS } from '../tokens/http-interceptors.token'
import { AbpRemoteError, AbpRemoteErrorInterceptor } from './abp-remote-error.interceptor'
import { AbpBusinessError, AbpResultInterceptor } from './abp-result.interceptor'

/** 默认响应处理链：先解包 WrapResult，再识别 RemoteServiceErrorResponse。 */
export const DEFAULT_HTTP_INTERCEPTORS: readonly InjectionToken<AbpHttpInterceptor>[] = [
  AbpResultInterceptor,
  AbpRemoteErrorInterceptor,
]

/** 生成 HTTP_INTERCEPTORS 多绑定，默认拦截器在前，额外 Token 在后，均解析为 DI 单例。 */
export function buildInterceptorProviders(
  extra: readonly InjectionToken<AbpHttpInterceptor>[] = [],
): AbpProvider[] {
  return [...DEFAULT_HTTP_INTERCEPTORS, ...extra].map((interceptor): AbpProvider => ({
    provide: ABP_HTTP_INTERCEPTORS,
    useExisting: interceptor,
  }))
}

export { AbpBusinessError, AbpRemoteError, AbpRemoteErrorInterceptor, AbpResultInterceptor }
