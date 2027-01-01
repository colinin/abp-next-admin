import type { AbpPermissionService } from '../services/permission.service'
import { createToken } from './create-token'

export const ABP_PERMISSION = createToken<AbpPermissionService>('core.permission')
