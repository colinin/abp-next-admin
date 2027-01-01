import type { AbpTimeService } from '../services/time.service'
import { createToken } from './create-token'

export const ABP_TIME = createToken<AbpTimeService>('core.time')
