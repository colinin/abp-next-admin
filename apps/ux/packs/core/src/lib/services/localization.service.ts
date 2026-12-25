import { inject, injectable } from 'tsyringe'
import { computed, shallowRef, type ComputedRef } from 'vue'
import type {
  AbpApplicationLocalizationConfiguration,
  AbpLocalization,
  AbpLocalizationParam,
  AbpLocalizationResource,
} from '../models/configuration.models'
import { ABP_CONFIG_STATE } from '../tokens/config-state.token'
import { ABP_ENVIRONMENT } from '../tokens/environment.token'
import { ABP_SESSION_STATE } from '../tokens/session-state.token'
import {
  createLocalizer,
  createLocalizerWithFallback,
  mergeLocalizationResource,
  resolveLocalizationResource,
} from '../utils/localization-utils'
import { interpolate } from '../utils/string-utils'
import type { AbpConfigStateService } from './config-state.service'
import type { AbpEnvironmentService } from './environment.service'
import type { AbpSessionStateService } from './session-state.service'

/**
 * 本地化服务，对应 ABP LocalizationService 的非 Angular 核心：
 * - 读取 ConfigState 中的后端本地化资源并递归合并 baseResources；
 * - addLocalization() 的 UI 文本覆盖同名后端文本；
 * - `$` 方法返回 Vue ComputedRef，其他方法语义与 ABP 一致。
 */
@injectable()
export class AbpLocalizationService {
  private readonly localizations = shallowRef<readonly AbpLocalization[]>([])

  public constructor(
    @inject(ABP_CONFIG_STATE) private readonly configState: AbpConfigStateService,
    @inject(ABP_SESSION_STATE) private readonly sessionState: AbpSessionStateService,
    @inject(ABP_ENVIRONMENT) private readonly environment: AbpEnvironmentService,
  ) {}

  public get currentLanguage(): string {
    return this.resolveLanguage()
  }

  public get currentLanguage$(): ComputedRef<string> {
    return computed(() => this.resolveLanguage())
  }

  public getLanguage(): string {
    return this.resolveLanguage()
  }

  public getLanguage$(): ComputedRef<string> {
    return computed(() => this.resolveLanguage())
  }

  public setLanguage(language: string): void {
    this.sessionState.setLanguage(language)
  }

  public onLanguageChange(listener: (next: string, previous: string) => void): () => void {
    return this.sessionState.onLanguageChange(listener)
  }

  /** 添加或覆盖 UI 本地化文本；同一 culture / resource / key 以后添加的为准。 */
  public addLocalization(localizations?: readonly AbpLocalization[]): void {
    if (!localizations || localizations.length === 0) {
      return
    }
    this.localizations.value = [...this.localizations.value, ...localizations]
  }

  public getResource(resourceName: string): Record<string, string> | undefined {
    return resolveLocalizationResource(this.effectiveLocalization(), resourceName)
  }

  public getResource$(resourceName: string): ComputedRef<Record<string, string> | undefined> {
    return computed(() => resolveLocalizationResource(this.effectiveLocalization(), resourceName))
  }

  public instant(
    key: AbpLocalizationParam | null | undefined,
    ...interpolateParams: Array<string | number>
  ): string {
    return this.translate(this.effectiveLocalization(), key, interpolateParams)
  }

  public get(
    key: AbpLocalizationParam | null | undefined,
    ...interpolateParams: Array<string | number>
  ): ComputedRef<string> {
    return computed(() => this.translate(this.effectiveLocalization(), key, interpolateParams))
  }

  public localize(
    resourceName: string,
    key: string,
    defaultValue: string,
  ): ComputedRef<string | null> {
    return computed(() => this.localizeSync(resourceName, key, defaultValue))
  }

  public localizeSync(resourceName: string, key: string, defaultValue: string): string | null {
    return createLocalizer(this.effectiveLocalization())(resourceName, key, defaultValue)
  }

  public localizeWithFallback(
    resourceNames: readonly string[],
    keys: readonly string[],
    defaultValue: string,
  ): ComputedRef<string> {
    return computed(() => this.localizeWithFallbackSync(resourceNames, keys, defaultValue))
  }

  public localizeWithFallbackSync(
    resourceNames: readonly string[],
    keys: readonly string[],
    defaultValue: string,
  ): string {
    return createLocalizerWithFallback(this.effectiveLocalization())(
      resourceNames,
      keys,
      defaultValue,
    )
  }

  private resolveLanguage(): string {
    const selected = this.sessionState.getLanguage()
    if (selected) {
      return selected
    }
    return this.configState.getOne('localization')?.currentCulture?.cultureName ?? ''
  }

  private effectiveLocalization(): AbpApplicationLocalizationConfiguration {
    const base = this.configState.getOne('localization')
    const language = this.resolveLanguage()
    let resources: Record<string, AbpLocalizationResource> | undefined = base?.resources
      ? { ...base.resources }
      : undefined

    for (const localization of this.localizations.value) {
      if (localization.culture !== language) {
        continue
      }
      for (const resource of localization.resources) {
        resources = mergeLocalizationResource(resources, resource.resourceName, resource.texts)
      }
    }

    return {
      ...base,
      resources: resources ?? {},
      defaultResourceName:
        base?.defaultResourceName ?? this.environment.snapshot.localization?.defaultResourceName,
    }
  }

  private translate(
    localization: AbpApplicationLocalizationConfiguration,
    key: AbpLocalizationParam | null | undefined,
    params: readonly (string | number)[],
  ): string {
    if (!key) {
      return ''
    }

    let defaultValue = ''
    let path: string
    if (typeof key === 'string') {
      path = key
    } else {
      defaultValue = key.defaultValue
      path = key.key
    }

    const separatorIndex = path.indexOf('::')
    if (separatorIndex < 0) {
      return defaultValue || path
    }
    const resourcePart = path.slice(0, separatorIndex)
    const sourceKey = path.slice(separatorIndex + 2)
    const resourceName = resourcePart || localization.defaultResourceName
    if (!resourceName) {
      return defaultValue || sourceKey
    }
    if (resourceName === '_') {
      return defaultValue || sourceKey
    }

    const raw =
      createLocalizer(localization)(resourceName, sourceKey, defaultValue || sourceKey) ??
      (defaultValue || sourceKey)
    if (!raw) {
      return defaultValue || path
    }
    return interpolate(raw, params)
  }
}
