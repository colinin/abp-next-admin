import type { AbpMultiTenancyService } from '../services/multi-tenancy.service'
import { createToken } from './create-token'

export const ABP_MULTI_TENANCY = createToken<AbpMultiTenancyService>('core.multi-tenancy')
