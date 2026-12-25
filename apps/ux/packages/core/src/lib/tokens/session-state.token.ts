import type { AbpSessionStateService } from '../services/session-state.service'
import { createToken } from './create-token'

export const ABP_SESSION_STATE = createToken<AbpSessionStateService>('core.session-state')
