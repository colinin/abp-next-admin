import 'reflect-metadata'
import { container as rootContainer, type InjectionToken } from 'tsyringe'
import type { AbpApplication } from '../models/app.models'
import type { AbpModule } from '../models/module.models'
import { collectModules } from '../providers/collect-modules'
import { registerProvider } from '../providers/register-provider'
import { ABP_INJECTOR } from '../tokens/injector.token'
import { TsyringeInjector } from './tsyringe-injector'

/**
 * 创建应用级 IoC 容器。
 * 先重置全局 tsyringe 容器并注册 ABP_INJECTOR，再按 imports 依赖顺序注册所有 providers。
 */
export function createAbpApp(...modules: readonly AbpModule[]): AbpApplication {
  rootContainer.reset()
  const injector = new TsyringeInjector(rootContainer)
  rootContainer.registerInstance(ABP_INJECTOR, injector)

  const ordered = collectModules(modules)
  for (const module of ordered) {
    for (const provider of module.providers) {
      registerProvider(rootContainer, injector, provider, module.name)
    }
  }

  return {
    injector,
    modules: Object.freeze(ordered.map((module) => module.name)),
    resolve<T>(token: InjectionToken<T>): T {
      return injector.resolve(token)
    },
    dispose(): void {
      rootContainer.reset()
    },
  }
}
