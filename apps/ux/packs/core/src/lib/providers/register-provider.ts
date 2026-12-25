import {
  Lifecycle,
  instanceCachingFactory,
  type DependencyContainer,
  type FactoryFunction,
} from 'tsyringe'
import type { AbpInjector } from '../models/app.models'
import type { AbpProvider, AbpProviderScope } from '../models/provider.models'
import { ABP_INJECTOR } from '../tokens/injector.token'

function scopeToLifecycle(scope: AbpProviderScope): Lifecycle {
  switch (scope) {
    case 'transient':
      return Lifecycle.Transient
    case 'resolution':
      return Lifecycle.ResolutionScoped
    case 'container':
      return Lifecycle.ContainerScoped
    default:
      return Lifecycle.Singleton
  }
}

/**
 * 把声明式 AbpProvider 注册到 tsyringe。
 * 这是包内部实现，调用方应通过模块的 providers 数组声明依赖。
 */
export function registerProvider(
  container: DependencyContainer,
  injector: AbpInjector,
  provider: AbpProvider,
  moduleName: string,
): void {
  if (provider.provide === ABP_INJECTOR) {
    throw new Error(`[abp] Module "${moduleName}" cannot override ABP_INJECTOR.`)
  }

  if ('useValue' in provider) {
    container.register(provider.provide, { useValue: provider.useValue })
    return
  }

  if ('useClass' in provider) {
    container.register(
      provider.provide,
      { useClass: provider.useClass },
      { lifecycle: scopeToLifecycle(provider.scope ?? 'singleton') },
    )
    return
  }

  if ('useFactory' in provider) {
    const scope = provider.scope ?? 'singleton'
    if (scope !== 'singleton' && scope !== 'transient') {
      throw new Error(
        `[abp] Module "${moduleName}" uses factory scope "${scope}". Use "singleton", "transient", or a class provider instead.`,
      )
    }
    const factory: FactoryFunction<unknown> = () => provider.useFactory(injector)
    container.register(provider.provide, {
      useFactory: scope === 'singleton' ? instanceCachingFactory(factory) : factory,
    })
    return
  }

  if ('useExisting' in provider) {
    container.register(provider.provide, { useToken: provider.useExisting })
    return
  }

  throw new Error(`[abp] Module "${moduleName}" contains an unsupported provider.`)
}
