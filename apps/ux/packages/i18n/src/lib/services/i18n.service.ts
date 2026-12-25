import { ABP_LOCALIZATION, inject, injectable } from '@abp/core'
import type { AbpLocalizationService } from '@abp/core'
import { ABP_I18N_RESOURCE_NAME, abpI18nLocalizations, type I18nKey } from '../resources'

/**
 * 宿主 UI 文本到 ABP 本地化的适配：
 * 在构造时通过 addLocalization() 注册 Ux 资源，翻译统一委托给 AbpLocalizationService.instant / get。
 */
@injectable()
export class AbpI18nService {
  public constructor(
    @inject(ABP_LOCALIZATION) private readonly localization: AbpLocalizationService,
  ) {
    this.localization.addLocalization(abpI18nLocalizations)
  }

  public readonly t = (key: I18nKey, ...params: Array<string | number>): string =>
    this.localization.instant(`${ABP_I18N_RESOURCE_NAME}::${key}`, ...params)

  public readonly $t = (key: I18nKey, ...params: Array<string | number>) =>
    this.localization.get(`${ABP_I18N_RESOURCE_NAME}::${key}`, ...params)

  public get currentLanguage(): string {
    return this.localization.currentLanguage
  }

  public get currentLanguage$() {
    return this.localization.currentLanguage$
  }

  public setLanguage(language: string): void {
    this.localization.setLanguage(language)
    uni.setLocale(language)
  }
}
