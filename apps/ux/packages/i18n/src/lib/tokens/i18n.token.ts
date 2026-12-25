import { createToken } from '@abp/core'
import type { AbpI18nService } from '../services/i18n.service'

export const ABP_I18N = createToken<AbpI18nService>('i18n')
