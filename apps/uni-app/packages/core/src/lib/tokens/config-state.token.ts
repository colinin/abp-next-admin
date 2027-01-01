import type { AbpConfigStateService } from '../services/config-state.service'
import { createToken } from './create-token'

export const ABP_CONFIG_STATE = createToken<AbpConfigStateService>('core.config-state')
