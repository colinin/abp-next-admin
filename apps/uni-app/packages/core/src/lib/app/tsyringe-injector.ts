import type { DependencyContainer, InjectionToken } from 'tsyringe'
import type { AbpInjector } from '../models/app.models'

/** 把 tsyringe 的 DependencyContainer 适配成最小 AbpInjector 接口。 */
export class TsyringeInjector implements AbpInjector {
  public constructor(private readonly container: DependencyContainer) {}

  public resolve<T>(token: InjectionToken<T>): T {
    return this.container.resolve<T>(token)
  }

  public has(token: InjectionToken<unknown>): boolean {
    return this.container.isRegistered(token)
  }
}
