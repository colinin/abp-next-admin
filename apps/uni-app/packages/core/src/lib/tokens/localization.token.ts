import type { AbpLocalizationService } from '../services/localization.service'
import { createToken } from './create-token'

export const ABP_LOCALIZATION = createToken<AbpLocalizationService>('core.localization')
