import type { InjectionToken } from 'tsyringe'
import type { AbpInjector } from './app.models'

export type AbpConstructable<T> = new (...args: any[]) => T

/**
 * provider 生命周期，映射到 tsyringe Lifecycle，默认 singleton。
 * useFactory 只支持 singleton 与 transient，其余场景请使用 useClass。
 */
export type AbpProviderScope = 'singleton' | 'transient' | 'resolution' | 'container'

export interface AbpProviderBase<T> {
  readonly provide: InjectionToken<T>
  readonly scope?: AbpProviderScope
}

export interface AbpValueProvider<T> extends AbpProviderBase<T> {
  readonly useValue: T
}

export interface AbpClassProvider<T> extends AbpProviderBase<T> {
  readonly useClass: AbpConstructable<T>
}

export interface AbpFactoryProvider<T> extends AbpProviderBase<T> {
  readonly useFactory: (injector: AbpInjector) => T
}

export interface AbpExistingProvider<T> {
  readonly provide: InjectionToken<T>
  readonly useExisting: InjectionToken<T>
}

export type AbpProvider<T = unknown> =
  | AbpValueProvider<T>
  | AbpClassProvider<T>
  | AbpFactoryProvider<T>
  | AbpExistingProvider<T>
