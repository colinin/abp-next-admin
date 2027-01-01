import type { AbpProvider } from './provider.models'

/** defineAbpModule() 创建、已冻结的模块描述。 */
export interface AbpModule {
  readonly kind: 'abp.module'
  readonly name: string
  readonly imports: readonly AbpModule[]
  readonly providers: readonly AbpProvider[]
}

export interface AbpModuleOptions {
  readonly name: string
  readonly imports?: readonly AbpModule[]
  readonly providers?: readonly AbpProvider[]
}
