import type { AbpInjector } from '../models/app.models'
import { createToken } from './create-token'

export const ABP_INJECTOR = createToken<AbpInjector>('core.injector')
