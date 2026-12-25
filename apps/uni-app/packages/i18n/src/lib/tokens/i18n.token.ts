import { createToken } from '@abp/core'
import type { I18n } from 'vue-i18n'
import type { AbpI18nService } from '../services/i18n.service.js'

export type AbpI18nInstance = I18n<any, any, any, false>

export const ABP_I18N = createToken<AbpI18nService>('i18n')
export const ABP_I18N_INSTANCE = createToken<AbpI18nInstance>('i18n.instance')
