import type { AbpEnvironmentService } from '../services/environment.service'
import { createToken } from './create-token'

export const ABP_ENVIRONMENT = createToken<AbpEnvironmentService>('core.environment')
