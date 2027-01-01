import type { InjectionToken } from 'tsyringe'
import type { AbpEnvironment } from './environment.models'
import type { AbpHttpInterceptor } from './http.models'

/** ABP_CORE_OPTIONS 与 provideAbpCore() 的配置。 */
export interface AbpCoreOptions {
  /** 主应用传入的初始环境；省略或为 null 时使用空环境。 */
  readonly environment?: AbpEnvironment | null
  /** 追加在默认拦截器之后的 HTTP 拦截器 Token 或可注入类。 */
  readonly interceptors?: readonly InjectionToken<AbpHttpInterceptor>[]
}
