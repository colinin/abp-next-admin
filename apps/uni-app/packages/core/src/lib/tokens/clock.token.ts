import type { AbpClock } from '../models/clock.models'
import { createToken } from './create-token'

export const ABP_CLOCK = createToken<AbpClock>('core.clock')
