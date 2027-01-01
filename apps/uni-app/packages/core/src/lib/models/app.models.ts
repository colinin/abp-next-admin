import type { InjectionToken } from 'tsyringe'
import type { AbpModule } from './module.models'

/** 对 tsyringe 容器的最小抽象，业务模块不直接依赖容器实现。 */
export interface AbpInjector {
  resolve<T>(token: InjectionToken<T>): T
  has(token: InjectionToken<unknown>): boolean
}

/** createAbpApp() 返回的应用描述。 */
export interface AbpApplication {
  readonly injector: AbpInjector
  /** 按依赖优先顺序展开并按对象去重后的模块名。 */
  readonly modules: readonly string[]
  resolve<T>(token: InjectionToken<T>): T
  dispose(): void
}

export type { AbpModule }
