import { ABP_AUTH_SERVICE } from '@abp/account'
import {
  ABP_ENVIRONMENT,
  ABP_HTTP_INTERCEPTORS,
  defineAbpModule,
  type AbpModule,
  type AbpProvider,
} from '@abp/core'
import { UserManager } from 'oidc-client-ts'
import { AbpOAuthHttpInterceptor } from '../interceptors/oauth-http.interceptor'
import type { AbpOAuthOptions } from '../models/oauth.models'
import { AbpOAuthStateStorage, AbpOAuthUserStorage } from '../services/abp-oauth-storage.service'
import { AbpOAuthAuthService } from '../services/auth.service'
import { AbpOAuthService } from '../services/oauth.service'
import {
  ABP_OAUTH,
  ABP_OAUTH_OPTIONS,
  ABP_OAUTH_STATE_STORE,
  ABP_OAUTH_USER_MANAGER,
  ABP_OAUTH_USER_STORE,
} from '../tokens/oauth.token'
import { resolveAbpOAuthSettings } from '../utils/oauth-settings'

/**
 * 启用独立的 @abp/oauth 模块：UserManager、AbpStorage 适配的 userStore/stateStore、
 * 响应式 AbpOAuthService，以及可选的 Bearer HTTP 拦截器。
 *
 * 用法：createAbpApp(provideAbpCore({ environment }), provideAbpOAuth({ settings }))
 */
export function provideAbpOAuth(options: AbpOAuthOptions = {}): AbpModule {
  const providers: AbpProvider[] = [
    { provide: ABP_OAUTH_OPTIONS, useValue: options },
    { provide: ABP_OAUTH_USER_STORE, useClass: AbpOAuthUserStorage },
    { provide: ABP_OAUTH_STATE_STORE, useClass: AbpOAuthStateStorage },
    {
      provide: ABP_OAUTH_USER_MANAGER,
      useFactory: (injector) => {
        const environment = injector.resolve(ABP_ENVIRONMENT).snapshot
        const settings = resolveAbpOAuthSettings(environment, options.settings)
        return new UserManager({
          ...settings,
          userStore: injector.resolve(ABP_OAUTH_USER_STORE),
          stateStore: injector.resolve(ABP_OAUTH_STATE_STORE),
        })
      },
    },
    { provide: UserManager, useExisting: ABP_OAUTH_USER_MANAGER },
    { provide: AbpOAuthService, useClass: AbpOAuthService },
    { provide: ABP_OAUTH, useExisting: AbpOAuthService },
    { provide: AbpOAuthAuthService, useClass: AbpOAuthAuthService },
    { provide: ABP_AUTH_SERVICE, useExisting: AbpOAuthAuthService },
    { provide: AbpOAuthHttpInterceptor, useClass: AbpOAuthHttpInterceptor },
  ]

  if (options.attachAccessToken !== false) {
    providers.push({ provide: ABP_HTTP_INTERCEPTORS, useExisting: AbpOAuthHttpInterceptor })
  }

  return defineAbpModule({ name: '@abp/oauth', providers })
}
