import { describe, expect, it } from 'vitest'
import {
  ABP_CLOCK,
  ABP_INJECTOR,
  createToken,
  createAbpApp,
  defineAbpModule,
  inject,
  injectable,
  type AbpClock,
  type AbpModule,
  type AbpProvider,
} from '../../public-api'

const VALUE = createToken<string>('spec.app.value')
const PREFIX = createToken<string>('spec.app.prefix')
const DERIVED = createToken<string>('spec.app.derived')
const ALIAS = createToken<string>('spec.app.alias')
const SINGLETON = createToken<{ id: number }>('spec.app.singleton')
const TRANSIENT = createToken<{ id: number }>('spec.app.transient')
const STAMP = createToken<StampService>('spec.app.stamp')

let nextId = 0

@injectable()
class TrackedService {
  public readonly id = ++nextId
}

@injectable()
class StampService {
  public constructor(@inject(ABP_CLOCK) private readonly clock: AbpClock) {}

  public timestamp(): number {
    return this.clock.now().getTime()
  }
}

describe('createAbpApp', () => {
  it('flattens imports before importers and lets a later provider win', () => {
    const base = defineAbpModule({
      name: 'spec.base',
      providers: [{ provide: VALUE, useValue: 'base' }],
    })
    const feature = defineAbpModule({
      name: 'spec.feature',
      imports: [base],
      providers: [{ provide: VALUE, useValue: 'feature' }],
    })

    const app = createAbpApp(feature)

    expect(app.modules).toEqual(['spec.base', 'spec.feature'])
    expect(app.resolve(VALUE)).toBe('feature')
    expect(app.injector.resolve(VALUE)).toBe('feature')
    expect(app.injector.has(VALUE)).toBe(true)
    expect(app.injector.has(createToken('spec.app.missing'))).toBe(false)
    expect(app.resolve(ABP_INJECTOR)).toBe(app.injector)
    app.dispose()
  })

  it('supports value, factory, existing and class providers', () => {
    const providers: readonly AbpProvider[] = [
      { provide: PREFIX, useValue: 'abp' },
      {
        provide: DERIVED,
        useFactory: (injector) => `${injector.resolve(PREFIX)}:abp`,
      },
      { provide: ALIAS, useExisting: DERIVED },
      { provide: SINGLETON, useClass: TrackedService },
    ]
    const app = createAbpApp(defineAbpModule({ name: 'spec.providers', providers }))

    expect(app.resolve(DERIVED)).toBe('abp:abp')
    expect(app.resolve(ALIAS)).toBe('abp:abp')
    expect(app.resolve(SINGLETON)).toBe(app.resolve(SINGLETON))
    app.dispose()
  })

  it('maps provider scopes and caches singleton factories', () => {
    let singletonCalls = 0
    let transientCalls = 0
    const app = createAbpApp(
      defineAbpModule({
        name: 'spec.scopes',
        providers: [
          { provide: SINGLETON, useClass: TrackedService, scope: 'singleton' },
          { provide: TRANSIENT, useClass: TrackedService, scope: 'transient' },
          {
            provide: createToken<number>('spec.scope.singleton-factory'),
            useFactory: () => ++singletonCalls,
          },
          {
            provide: createToken<number>('spec.scope.transient-factory'),
            useFactory: () => ++transientCalls,
            scope: 'transient',
          },
        ],
      }),
    )

    expect(app.resolve(SINGLETON)).toBe(app.resolve(SINGLETON))
    expect(app.resolve(TRANSIENT)).not.toBe(app.resolve(TRANSIENT))
    expect(singletonCalls).toBe(0)
    expect(transientCalls).toBe(0)
    const cached = app.resolve(createToken<number>('spec.scope.singleton-factory'))
    expect(cached).toBe(1)
    expect(app.resolve(createToken<number>('spec.scope.singleton-factory'))).toBe(1)
    expect(app.resolve(createToken<number>('spec.scope.transient-factory'))).toBe(1)
    expect(app.resolve(createToken<number>('spec.scope.transient-factory'))).toBe(2)
    app.dispose()
  })

  it('constructs injectable classes with tsyringe constructor injection', () => {
    const fixed = new Date('2031-02-03T04:05:06.000Z')
    const module = defineAbpModule({
      name: 'spec.injectable',
      providers: [
        { provide: ABP_CLOCK, useValue: { now: () => fixed } },
        { provide: STAMP, useClass: StampService },
      ],
    })
    const app = createAbpApp(module)

    expect(app.resolve(STAMP).timestamp()).toBe(fixed.getTime())
    app.dispose()
  })

  it('rejects circular imports and invalid modules', () => {
    const first: {
      kind: 'abp.module'
      name: string
      imports: AbpModule[]
      providers: readonly AbpProvider[]
    } = {
      kind: 'abp.module',
      name: 'spec.cycle.first',
      imports: [],
      providers: [],
    }
    const second: AbpModule = {
      kind: 'abp.module',
      name: 'spec.cycle.second',
      imports: [first],
      providers: [],
    }
    first.imports.push(second)

    expect(() => createAbpApp(first)).toThrow(/Circular module import/)
    expect(() => defineAbpModule({ name: '  ' })).toThrow(/name must not be empty/)
  })

  it('rejects overrides of ABP_INJECTOR and invalid factory scopes', () => {
    expect(() =>
      createAbpApp(
        defineAbpModule({
          name: 'spec.bad-injector',
          providers: [{ provide: ABP_INJECTOR, useValue: {} }],
        }),
      ),
    ).toThrow(/cannot override ABP_INJECTOR/)

    expect(() =>
      createAbpApp(
        defineAbpModule({
          name: 'spec.bad-factory-scope',
          providers: [
            {
              provide: VALUE,
              useFactory: () => 'never',
              scope: 'container',
            },
          ],
        }),
      ),
    ).toThrow(/uses factory scope "container"/)
  })

  it('starts each call from a clean container and clears it on dispose', () => {
    const first = createAbpApp(
      defineAbpModule({
        name: 'spec.first',
        providers: [{ provide: VALUE, useValue: 'first' }],
      }),
    )
    const second = createAbpApp(
      defineAbpModule({
        name: 'spec.second',
        providers: [{ provide: VALUE, useValue: 'second' }],
      }),
    )

    expect(first.resolve(VALUE)).toBe('second')
    expect(second.injector.has(VALUE)).toBe(true)
    second.dispose()
    expect(second.injector.has(VALUE)).toBe(false)
  })
})
