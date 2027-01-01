import { defineAbpModule } from '@abp/core'
import type { AbpModule, AbpProvider } from '@abp/core'
import type { AbpI18nInstance } from '@abp/i18n'
import { registerAccountI18nMessages } from '../locale'
import {
  accountConfigOptionsFactory,
  type AbpAccountOptions,
} from '../models/account-options.models'
import { AbpAccountService } from '../proxies/account.service'
import { AbpIdentityLinkUserService } from '../proxies/identity-link-user.service'
import { AbpIdentityUserPasskeyService } from '../proxies/identity-user-passkey.service'
import { AbpMyClaimService } from '../proxies/my-claim.service'
import { AbpMySecurityLogService } from '../proxies/my-security-log.service'
import { AbpProfileService } from '../proxies/profile.service'
import { AbpAuthWrapperService } from '../services/auth-wrapper.service'
import { AbpManageProfileStateService } from '../services/manage-profile-state.service'
import { AbpTenantBoxService } from '../services/tenant-box.service'
import {
  ABP_ACCOUNT,
  ABP_ACCOUNT_CONFIG_OPTIONS,
  ABP_ACCOUNT_OPTIONS,
  ABP_AUTH_WRAPPER,
  ABP_IDENTITY_LINK_USER,
  ABP_IDENTITY_USER_PASSKEY,
  ABP_MANAGE_PROFILE_STATE,
  ABP_MY_CLAIM,
  ABP_MY_SECURITY_LOG,
  ABP_PROFILE,
  ABP_RE_LOGIN_CONFIRMATION,
  ABP_TENANT_BOX,
} from '../tokens/account.token'

/** provideAbpAccount() 的模块配置。 */
export interface AbpAccountProviderOptions {
  /** 宿主 i18n 实例；传入时合并 account.* 文案。 */
  readonly i18n?: AbpI18nInstance
  /** 传给 @abp/account 的账户模块配置。 */
  readonly accountOptions?: AbpAccountOptions
}

/**
 * 启用 @abp/account：账户/资料/安全日志/关联账户/passkey HTTP 代理，
 * 以及 account-core 的 AuthWrapper、TenantBox 与 ManageProfileState 的无 DOM 实现。
 *
 * 用法：createAbpApp(provideAbpCore(...), provideAbpOAuth(...), provideAbpAccount())
 */
export function provideAbpAccount(options: AbpAccountProviderOptions = {}): AbpModule {
  const { i18n, accountOptions = {} } = options
  i18n && registerAccountI18nMessages(i18n)
  const providers: AbpProvider[] = [
    { provide: ABP_ACCOUNT_CONFIG_OPTIONS, useValue: accountOptions },
    { provide: ABP_ACCOUNT_OPTIONS, useValue: accountConfigOptionsFactory(accountOptions) },
    {
      provide: ABP_RE_LOGIN_CONFIRMATION,
      useValue: accountOptions.isPersonalSettingsChangedConfirmationActive ?? true,
    },

    { provide: AbpAccountService, useClass: AbpAccountService },
    { provide: ABP_ACCOUNT, useExisting: AbpAccountService },
    { provide: AbpProfileService, useClass: AbpProfileService },
    { provide: ABP_PROFILE, useExisting: AbpProfileService },
    { provide: AbpIdentityLinkUserService, useClass: AbpIdentityLinkUserService },
    { provide: ABP_IDENTITY_LINK_USER, useExisting: AbpIdentityLinkUserService },
    { provide: AbpMyClaimService, useClass: AbpMyClaimService },
    { provide: ABP_MY_CLAIM, useExisting: AbpMyClaimService },
    { provide: AbpMySecurityLogService, useClass: AbpMySecurityLogService },
    { provide: ABP_MY_SECURITY_LOG, useExisting: AbpMySecurityLogService },
    { provide: AbpIdentityUserPasskeyService, useClass: AbpIdentityUserPasskeyService },
    { provide: ABP_IDENTITY_USER_PASSKEY, useExisting: AbpIdentityUserPasskeyService },
    { provide: AbpManageProfileStateService, useClass: AbpManageProfileStateService },
    { provide: ABP_MANAGE_PROFILE_STATE, useExisting: AbpManageProfileStateService },
    { provide: AbpAuthWrapperService, useClass: AbpAuthWrapperService },
    { provide: ABP_AUTH_WRAPPER, useExisting: AbpAuthWrapperService },
    { provide: AbpTenantBoxService, useClass: AbpTenantBoxService },
    { provide: ABP_TENANT_BOX, useExisting: AbpTenantBoxService },
  ]
  return defineAbpModule({ name: '@abp/account', providers })
}
