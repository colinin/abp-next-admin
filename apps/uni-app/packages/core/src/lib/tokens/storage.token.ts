import type { AbpStorage } from '../models/storage.models'
import { createToken } from './create-token'

export const ABP_STORAGE = createToken<AbpStorage>('core.storage')
