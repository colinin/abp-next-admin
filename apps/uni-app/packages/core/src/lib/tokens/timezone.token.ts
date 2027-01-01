import type { AbpTimezoneService } from '../services/timezone.service'
import { createToken } from './create-token'

export const ABP_TIMEZONE = createToken<AbpTimezoneService>('core.timezone')
