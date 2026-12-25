import {
  ABP_CONFIG_STATE,
  ABP_SESSION_STATE,
  inject,
  injectable,
  resolveLocalizationResource,
} from '@abp/core'
import type {
  AbpApplicationLocalizationConfiguration,
  AbpConfigStateService,
  AbpSessionStateService,
} from '@abp/core'
import { computed, watch } from 'vue'
import { ABP_I18N_INSTANCE, type AbpI18nInstance } from '../tokens/i18n.token.js'

function collectAbpMessages(
  localization: AbpApplicationLocalizationConfiguration,
): Record<string, string> {
  const resourceNames = new Set([
    ...Object.keys(localization.resources ?? {}),
    ...Object.keys(localization.values ?? {}),
  ])
  const messages: Record<string, string> = {}
  for (const resourceName of resourceNames) {
    const texts =
      resolveLocalizationResource(localization, resourceName) ?? localization.values?.[resourceName]
    if (!texts) {
      continue
    }
    for (const [key, value] of Object.entries(texts)) {
      messages[`${resourceName}::${key}`] = value
    }
  }
  return messages
}

/**
 * 宿主 UI 文本到 vue-i18n 的适配：
 * 主应用持有的 vue-i18n 实例由容器注入；这里监听 AbpConfigStateService 的
 * localization 变化，并把 ABP 后端返回的资源动态 merge 进该实例的消息表。
 */
@injectable()
export class AbpI18nService {
  public constructor(
    @inject(ABP_CONFIG_STATE) private readonly configState: AbpConfigStateService,
    @inject(ABP_SESSION_STATE) private readonly sessionState: AbpSessionStateService,
    @inject(ABP_I18N_INSTANCE) private readonly i18n: AbpI18nInstance,
  ) {
    watch(
      () => this.configState.getOne('localization'),
      (localization) => {
        this.syncLocalization(localization)
      },
      { immediate: true, deep: true, flush: 'sync' },
    )
  }

  public readonly t = (key: string, ...params: Array<string | number>): string =>
    this.i18n.global.t(key, params)

  public readonly t$ = (key: string, ...params: Array<string | number>) =>
    computed(() => this.i18n.global.t(key, params))

  public get currentLanguage(): string {
    return this.i18n.global.locale.value
  }

  public get currentLanguage$() {
    return computed(() => this.i18n.global.locale.value)
  }

  public setLanguage(language: string): void {
    this.i18n.global.locale.value = language
    this.sessionState.setLanguage(language)
    uni.setLocale(language)
  }

  private syncLocalization(
    localization: AbpApplicationLocalizationConfiguration | undefined,
  ): void {
    if (!localization) {
      return
    }
    const culture = localization.currentCulture?.cultureName
    if (!culture) {
      return
    }
    if (this.i18n.global.locale.value !== culture) {
      this.i18n.global.locale.value = culture
    }
    this.i18n.global.mergeLocaleMessage(culture, collectAbpMessages(localization))
  }
}
