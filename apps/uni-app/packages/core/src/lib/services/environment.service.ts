import { inject, injectable } from 'tsyringe'
import { computed, shallowRef, watch } from 'vue'
import type { ComputedRef, ShallowRef } from 'vue'
import type { AbpCoreOptions } from '../models/core.models'
import type { AbpApis, AbpEnvironment, AbpImpersonation } from '../models/environment.models'
import { ABP_CORE_OPTIONS } from '../tokens/core-options.token'
import { normalizeIssuer } from '../utils/url'

function emptyEnvironment(): AbpEnvironment {
  return {
    production: false,
    application: { name: '' },
    apis: { default: { url: '' } },
  }
}

function selectApiUrl(apis: AbpApis, name: string | undefined): string {
  const endpoint = name ? apis[name] : undefined
  return endpoint?.url || apis.default.url
}

/**
 * 响应式的应用环境服务。
 * 初始值来自 ABP_CORE_OPTIONS；只能在 provideAbpCore() 启用后由 tsyringe 创建。
 */
@injectable()
export class AbpEnvironmentService {
  private readonly current: ShallowRef<AbpEnvironment>

  /** 始终与当前快照同步的只读计算属性。 */
  public readonly environment$: ComputedRef<AbpEnvironment>

  public constructor(@inject(ABP_CORE_OPTIONS) options: AbpCoreOptions = {}) {
    this.current = shallowRef(options.environment ?? emptyEnvironment())
    this.environment$ = computed(() => this.current.value)
  }

  /** 当前环境快照。 */
  public get snapshot(): AbpEnvironment {
    return this.current.value
  }

  /** 取 API 根地址；未配置名称或地址为空时回退到 apis.default.url。 */
  public getApiUrl(apiName?: string): string {
    return selectApiUrl(this.current.value.apis, apiName)
  }

  public getApiUrl$(apiName?: string): ComputedRef<string> {
    return computed(() => selectApiUrl(this.current.value.apis, apiName))
  }

  /** 取 OAuth issuer，非空时自动补全末尾斜杠。 */
  public getIssuer(): string | undefined {
    return normalizeIssuer(this.current.value.oAuthConfig?.issuer)
  }

  public getIssuer$(): ComputedRef<string | undefined> {
    return computed(() => normalizeIssuer(this.current.value.oAuthConfig?.issuer))
  }

  /** 读取 OAuth 模拟登录配置，未配置时返回空对象。 */
  public getImpersonation(): AbpImpersonation {
    return this.current.value.oAuthConfig?.impersonation ?? {}
  }

  public getImpersonation$(): ComputedRef<AbpImpersonation> {
    return computed(() => this.current.value.oAuthConfig?.impersonation ?? {})
  }

  /** ABP EnvironmentService 的兼容别名。 */
  public getEnvironment(): AbpEnvironment {
    return this.snapshot
  }

  public getEnvironment$(): ComputedRef<AbpEnvironment> {
    return this.environment$
  }

  /** 整体替换环境配置，并触发响应式更新与 onChange 订阅。 */
  public set(next: AbpEnvironment): void {
    this.current.value = next
  }

  /** ABP EnvironmentService 的兼容别名。 */
  public setState(next: AbpEnvironment): void {
    this.set(next)
  }

  /** 订阅环境替换；返回取消订阅函数，订阅时不会立即执行。 */
  public onChange(listener: (next: AbpEnvironment, previous: AbpEnvironment) => void): () => void {
    return watch(this.current, (next, previous) => listener(next, previous), { flush: 'sync' })
  }
}
