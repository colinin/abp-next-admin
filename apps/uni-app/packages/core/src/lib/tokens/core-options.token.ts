import type { AbpCoreOptions } from '../models/core.models'
import { createToken } from './create-token'

export const ABP_CORE_OPTIONS = createToken<AbpCoreOptions>('core.options')
