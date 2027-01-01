import { defineAbpModule } from '@abp/core'
import type { AbpModule, AbpProvider } from '@abp/core'
import type { AbpI18nInstance } from '@abp/i18n'
import { registerIdentityI18nMessages } from '../locale'
import { AbpIdentityClaimTypeService } from '../proxies/claim-type.service'
import { AbpIdentityOrganizationUnitService } from '../proxies/organization-unit.service'
import { AbpIdentityRoleService } from '../proxies/role.service'
import { AbpIdentitySessionService } from '../proxies/session.service'
import { AbpIdentityUserIntegrationService } from '../proxies/user-integration.service'
import { AbpIdentityUserLookupService } from '../proxies/user-lookup.service'
import { AbpIdentityUserService } from '../proxies/user.service'
import {
  ABP_IDENTITY_CLAIM_TYPE,
  ABP_IDENTITY_ORGANIZATION_UNIT,
  ABP_IDENTITY_ROLE,
  ABP_IDENTITY_SESSION,
  ABP_IDENTITY_USER,
  ABP_IDENTITY_USER_INTEGRATION,
  ABP_IDENTITY_USER_LOOKUP,
} from '../tokens/identity.token'

/** provideAbpIdentity() 的模块配置。 */
export interface AbpIdentityProviderOptions {
  /** 宿主 i18n 实例；传入时合并 identity.* 文案。 */
  readonly i18n?: AbpI18nInstance
}

/**
 * 启用 @abp/identity：用户、角色、声明类型、会话、组织单元、
 * 用户查找与用户集成 HTTP 代理，以及用户管理组件所需的内置文案。
 *
 * 传入宿主 i18n 时，会把 identity 文案合并到已注册的 zh-* 与 en-* 语言中。
 * 用法：createAbpApp(provideAbpCore(...), provideAbpI18n({ i18n }), provideAbpIdentity({ i18n }))
 */
export function provideAbpIdentity(options: AbpIdentityProviderOptions = {}): AbpModule {
  const { i18n } = options
  i18n && registerIdentityI18nMessages(i18n)
  const providers: AbpProvider[] = [
    { provide: AbpIdentityUserService, useClass: AbpIdentityUserService },
    { provide: ABP_IDENTITY_USER, useExisting: AbpIdentityUserService },
    { provide: AbpIdentityRoleService, useClass: AbpIdentityRoleService },
    { provide: ABP_IDENTITY_ROLE, useExisting: AbpIdentityRoleService },
    { provide: AbpIdentityClaimTypeService, useClass: AbpIdentityClaimTypeService },
    { provide: ABP_IDENTITY_CLAIM_TYPE, useExisting: AbpIdentityClaimTypeService },
    { provide: AbpIdentitySessionService, useClass: AbpIdentitySessionService },
    { provide: ABP_IDENTITY_SESSION, useExisting: AbpIdentitySessionService },
    {
      provide: AbpIdentityOrganizationUnitService,
      useClass: AbpIdentityOrganizationUnitService,
    },
    {
      provide: ABP_IDENTITY_ORGANIZATION_UNIT,
      useExisting: AbpIdentityOrganizationUnitService,
    },
    { provide: AbpIdentityUserLookupService, useClass: AbpIdentityUserLookupService },
    { provide: ABP_IDENTITY_USER_LOOKUP, useExisting: AbpIdentityUserLookupService },
    {
      provide: AbpIdentityUserIntegrationService,
      useClass: AbpIdentityUserIntegrationService,
    },
    {
      provide: ABP_IDENTITY_USER_INTEGRATION,
      useExisting: AbpIdentityUserIntegrationService,
    },
  ]
  return defineAbpModule({ name: '@abp/identity', providers })
}
