import { createToken } from '@abp/core'
import type { AbpAccountOptions, AbpResolvedAccountOptions } from '../models/account-options.models'
import type { AbpAccountService } from '../proxies/account.service'
import type { AbpIdentityLinkUserService } from '../proxies/identity-link-user.service'
import type { AbpIdentityUserPasskeyService } from '../proxies/identity-user-passkey.service'
import type { AbpMyClaimService } from '../proxies/my-claim.service'
import type { AbpMySecurityLogService } from '../proxies/my-security-log.service'
import type { AbpProfileService } from '../proxies/profile.service'
import type { AbpAuthService } from '../services/auth.service'
import type { AbpAuthWrapperService } from '../services/auth-wrapper.service'
import type { AbpManageProfileStateService } from '../services/manage-profile-state.service'
import type { AbpTenantBoxService } from '../services/tenant-box.service'

export const ABP_ACCOUNT_CONFIG_OPTIONS = createToken<AbpAccountOptions>('account.config-options')
export const ABP_ACCOUNT_OPTIONS = createToken<AbpResolvedAccountOptions>('account.options')
export const ABP_RE_LOGIN_CONFIRMATION = createToken<boolean>('account.re-login-confirmation')

export const ABP_ACCOUNT = createToken<AbpAccountService>('account.service')
export const ABP_PROFILE = createToken<AbpProfileService>('account.profile')
export const ABP_IDENTITY_LINK_USER = createToken<AbpIdentityLinkUserService>(
  'account.identity-link-user',
)
export const ABP_MY_CLAIM = createToken<AbpMyClaimService>('account.my-claim')
export const ABP_MY_SECURITY_LOG = createToken<AbpMySecurityLogService>('account.my-security-log')
export const ABP_IDENTITY_USER_PASSKEY = createToken<AbpIdentityUserPasskeyService>(
  'account.identity-user-passkey',
)
export const ABP_MANAGE_PROFILE_STATE = createToken<AbpManageProfileStateService>(
  'account.manage-profile-state',
)
export const ABP_AUTH_WRAPPER = createToken<AbpAuthWrapperService>('account.auth-wrapper')
export const ABP_AUTH_SERVICE = createToken<AbpAuthService>('account.auth')
export const ABP_TENANT_BOX = createToken<AbpTenantBoxService>('account.tenant-box')
