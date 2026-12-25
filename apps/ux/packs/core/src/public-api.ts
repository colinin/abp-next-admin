import 'reflect-metadata'

// 常用 tsyringe API 由 core 统一出口暴露，业务模块无需直接依赖 tsyringe。
export {
  autoInjectable,
  container,
  delay,
  inject,
  injectable,
  injectAll,
  injectAllWithTransform,
  injectWithTransform,
  instanceCachingFactory,
  instancePerContainerCachingFactory,
  Lifecycle,
  predicateAwareClassFactory,
  registry,
  scoped,
  singleton,
} from 'tsyringe'
export type { DependencyContainer, InjectionToken } from 'tsyringe'

export type * from './lib/models'
export * from './lib/tokens'
export * from './lib/providers'
export * from './lib/app'
export * from './lib/clients'
export * from './lib/services'
export * from './lib/interceptors'
export * from './lib/validators'
export * from './lib/utils'
