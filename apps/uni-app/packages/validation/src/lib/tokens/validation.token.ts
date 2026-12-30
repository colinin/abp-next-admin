import { createToken } from '@abp/core'
import type { AbpValidationService } from '../services/validation.service'

export const ABP_VALIDATION = createToken<AbpValidationService>('validation')
