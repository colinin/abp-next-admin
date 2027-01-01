import { container } from '@abp/core'
import type { AbpI18nService } from '../services/i18n.service.js'
import { ABP_I18N } from '../tokens/i18n.token.js'

/**
 * 页面与业务代码的 i18n 入口；返回服务中的 t / t$ 等成员，翻译基于
 * AbpLocalizationService.instant，并随核心 localization 状态响应式更新。
 */
export function useI18n(): AbpI18nService {
  return container.resolve(ABP_I18N)
}
