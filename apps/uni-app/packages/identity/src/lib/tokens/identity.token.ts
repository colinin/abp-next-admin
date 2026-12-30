import { createToken } from '@abp/core'
import type { AbpIdentityClaimTypeService } from '../services/claim-type.service'
import type { AbpIdentityOrganizationUnitService } from '../services/organization-unit.service'
import type { AbpIdentityRoleService } from '../services/role.service'
import type { AbpIdentitySessionService } from '../services/session.service'
import type { AbpIdentityUserIntegrationService } from '../services/user-integration.service'
import type { AbpIdentityUserLookupService } from '../services/user-lookup.service'
import type { AbpIdentityUserService } from '../services/user.service'

export const ABP_IDENTITY_USER = createToken<AbpIdentityUserService>('identity.user')
export const ABP_IDENTITY_ROLE = createToken<AbpIdentityRoleService>('identity.role')
export const ABP_IDENTITY_CLAIM_TYPE =
  createToken<AbpIdentityClaimTypeService>('identity.claim-type')
export const ABP_IDENTITY_SESSION = createToken<AbpIdentitySessionService>('identity.session')
export const ABP_IDENTITY_ORGANIZATION_UNIT = createToken<AbpIdentityOrganizationUnitService>(
  'identity.organization-unit',
)
export const ABP_IDENTITY_USER_LOOKUP =
  createToken<AbpIdentityUserLookupService>('identity.user-lookup')
export const ABP_IDENTITY_USER_INTEGRATION = createToken<AbpIdentityUserIntegrationService>(
  'identity.user-integration',
)
