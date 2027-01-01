import { inject, injectable } from 'tsyringe'
import type { ComputedRef } from 'vue'
import { AbpApplicationConfigurationService } from '../proxies/abp-application-configuration.service'
import { AbpApplicationLocalizationService } from '../proxies/abp-application-localization.service'
import type { AbpApplicationConfiguration } from '../models/configuration.models'
import { ABP_ENVIRONMENT } from '../tokens/environment.token'
import { ABP_SESSION_STATE } from '../tokens/session-state.token'
import { ReactiveStore } from '../utils/reactive-store'
import type { AbpEnvironmentService } from './environment.service'
import type { AbpSessionStateService } from './session-state.service'

function splitKeys(keys: string | readonly string[]): string[] {
  if (typeof keys === 'string') {
    return keys.split('.')
  }
  if (Array.isArray(keys)) {
    return [...keys]
  }
  throw new Error('[abp] The path must be a dot-separated string or a string array.')
}

function isIndexable(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}

function readDeep(source: unknown, keys: readonly string[]): unknown {
  let current = source
  for (const key of keys) {
    if (!isIndexable(current)) {
      return undefined
    }
    current = current[key]
  }
  return current
}

/**
 * 响应式应用配置状态，对应 ABP 的 ApplicationConfigurationDto 与 ConfigStateService。
 * 状态由 setState / refreshAppState 写入，页面通过 get* 快照或 `$` ComputedRef 读取。
 */
@injectable()
export class AbpConfigStateService {
  private readonly store = new ReactiveStore<AbpApplicationConfiguration>({})

  public constructor(
    @inject(AbpApplicationConfigurationService)
    private readonly configurationClient: AbpApplicationConfigurationService,
    @inject(AbpApplicationLocalizationService)
    private readonly localizationClient: AbpApplicationLocalizationService,
    @inject(ABP_ENVIRONMENT) private readonly environment: AbpEnvironmentService,
    @inject(ABP_SESSION_STATE) private readonly sessionState: AbpSessionStateService,
  ) {}

  public setState(config: AbpApplicationConfiguration): void {
    this.store.set(config)
  }

  public patchState(patch: Partial<AbpApplicationConfiguration>): void {
    this.store.patch(patch)
  }

  public reset(): void {
    this.store.set({})
  }

  public onChange(
    listener: (next: AbpApplicationConfiguration, previous: AbpApplicationConfiguration) => void,
  ): () => void {
    return this.store.onChange(listener)
  }

  public getAll(): AbpApplicationConfiguration {
    return this.store.state
  }

  public getAll$(): ComputedRef<AbpApplicationConfiguration> {
    return this.store.select((state) => state)
  }

  public getOne<K extends keyof AbpApplicationConfiguration>(
    key: K,
  ): AbpApplicationConfiguration[K] | undefined {
    return this.store.state[key]
  }

  public getOne$<K extends keyof AbpApplicationConfiguration>(
    key: K,
  ): ComputedRef<AbpApplicationConfiguration[K] | undefined> {
    return this.store.select((state) => state[key])
  }

  public getDeep<T = unknown>(keys: string | readonly string[]): T | undefined {
    // oxlint-disable-next-line typescript/no-unsafe-type-assertion -- caller selects T by path, as in ABP.
    return readDeep(this.store.state, splitKeys(keys)) as T | undefined
  }

  public getDeep$<T = unknown>(keys: string | readonly string[]): ComputedRef<T | undefined> {
    const path = splitKeys(keys)
    // oxlint-disable-next-line typescript/no-unsafe-type-assertion -- caller selects T by path, as in ABP.
    return this.store.select((state) => readDeep(state, path) as T | undefined)
  }

  public getFeature(key: string): string | undefined {
    return this.store.state.features?.values?.[key]
  }

  public getFeature$(key: string): ComputedRef<string | undefined> {
    return this.store.select((state) => state.features?.values?.[key])
  }

  public getFeatures(keys: readonly string[]): Record<string, string | undefined> | undefined {
    const values = this.store.state.features?.values
    return values ? Object.fromEntries(keys.map((key) => [key, values[key]])) : undefined
  }

  public getFeatures$(
    keys: readonly string[],
  ): ComputedRef<Record<string, string | undefined> | undefined> {
    return this.store.select((state) => {
      const values = state.features?.values
      return values ? Object.fromEntries(keys.map((key) => [key, values[key]])) : undefined
    })
  }

  public getFeatureIsEnabled(key: string): boolean {
    return this.store.state.features?.values?.[key] === 'true'
  }

  public getFeatureIsEnabled$(key: string): ComputedRef<boolean> {
    return this.store.select((state) => state.features?.values?.[key] === 'true')
  }

  public getSetting(key: string): string | undefined {
    return this.store.state.setting?.values?.[key]
  }

  public getSetting$(key: string): ComputedRef<string | undefined> {
    return this.store.select((state) => state.setting?.values?.[key])
  }

  public getSettingIsTrue(key: string): boolean {
    return this.store.state.setting?.values?.[key] === 'true'
  }

  public getSettingIsTrue$(key: string): ComputedRef<boolean> {
    return this.store.select((state) => state.setting?.values?.[key] === 'true')
  }

  public getSettings(keyword?: string): Record<string, string> {
    const values = this.store.state.setting?.values ?? {}
    if (!keyword) {
      return values
    }
    return Object.fromEntries(Object.entries(values).filter(([key]) => key.includes(keyword)))
  }

  public getSettings$(keyword?: string): ComputedRef<Record<string, string>> {
    return this.store.select((state) => {
      const values = state.setting?.values ?? {}
      if (!keyword) {
        return values
      }
      return Object.fromEntries(Object.entries(values).filter(([key]) => key.includes(keyword)))
    })
  }

  public getGlobalFeatures(): AbpApplicationConfiguration['globalFeatures'] {
    return this.store.state.globalFeatures
  }

  public getGlobalFeatures$(): ComputedRef<AbpApplicationConfiguration['globalFeatures']> {
    return this.store.select((state) => state.globalFeatures)
  }

  public getGlobalFeatureIsEnabled(key: string): boolean {
    return this.store.state.globalFeatures?.enabledFeatures?.includes(key) ?? false
  }

  public getGlobalFeatureIsEnabled$(key: string): ComputedRef<boolean> {
    return this.store.select(
      (state) => state.globalFeatures?.enabledFeatures?.includes(key) ?? false,
    )
  }

  /**
   * 从 ABP 后端刷新应用配置：先取 application-configuration，再取一次本地化资源。
   * 传入 preferredLanguage 时优先按该语言请求 localization，否则使用后端配置的当前文化。
   */
  public async refreshAppState(preferredLanguage?: string): Promise<AbpApplicationConfiguration> {
    const config = await this.configurationClient.get({
      includeLocalizationResources: false,
    })
    const cultureName =
      preferredLanguage?.trim() || config.localization?.currentCulture?.cultureName
    if (cultureName) {
      const localization = await this.localizationClient.get({
        cultureName,
        onlyDynamics: false,
      })
      config.localization = {
        ...config.localization,
        ...localization,
        defaultResourceName:
          config.localization?.defaultResourceName ??
          this.environment.snapshot.localization?.defaultResourceName,
      }
    }
    this.setState(config)
    this.sessionState.setTenant(config.currentTenant ?? null)
    return config
  }

  /** 只刷新某个语言的本地化资源，并合并进当前配置。 */
  public async refreshLocalization(language: string): Promise<void> {
    const localization = await this.localizationClient.get({
      cultureName: language,
      onlyDynamics: false,
    })
    const current = this.store.state
    this.store.patch({
      localization: {
        ...current.localization,
        ...localization,
        defaultResourceName:
          current.localization?.defaultResourceName ??
          this.environment.snapshot.localization?.defaultResourceName,
      },
    })
  }
}
