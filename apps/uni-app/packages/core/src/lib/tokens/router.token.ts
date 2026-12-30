import type { AbpRouterService } from '../services/router.service'
import { createToken } from './create-token'

export const ABP_ROUTER = createToken<AbpRouterService>('core.router')
