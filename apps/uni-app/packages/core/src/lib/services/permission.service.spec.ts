import { afterEach, describe, expect, it, vi } from 'vitest'
import {
  ABP_CONFIG_STATE,
  ABP_PERMISSION,
  createAbpApp,
  provideAbpCore,
  type AbpEnvironment,
  type AbpHasPolicy,
} from '../../public-api'

const ENVIRONMENT: AbpEnvironment = {
  production: false,
  application: { name: 'ABP' },
  apis: { default: { url: 'https://api.example.com' } },
}

interface DemoItem extends AbpHasPolicy {
  readonly name: string
}

describe('AbpPermissionService', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  // oxlint-disable-next-line unicorn/consistent-function-scoping -- test-local factory.
  function setup() {
    vi.stubGlobal('uni', {
      getStorageSync: () => '',
      setStorageSync: () => undefined,
      removeStorageSync: () => undefined,
      clearStorageSync: () => undefined,
      getStorageInfoSync: () => ({ keys: [], currentSize: 0, limitSize: 0 }),
    })
    const app = createAbpApp(provideAbpCore({ environment: ENVIRONMENT }))
    const config = app.resolve(ABP_CONFIG_STATE)
    config.setState({
      auth: {
        grantedPolicies: {
          'App.Read': true,
          'App.Write': false,
          'App.Delete': true,
          'App.Admin': true,
        },
      },
    })
    return { app, permission: app.resolve(ABP_PERMISSION) }
  }

  it('evaluates single policies, AND / OR expressions and empty policies', () => {
    const { app, permission } = setup()
    try {
      expect(permission.getGrantedPolicy(undefined)).toBe(true)
      expect(permission.getGrantedPolicy('')).toBe(true)
      expect(permission.getGrantedPolicy('App.Read')).toBe(true)
      expect(permission.getGrantedPolicy('App.Write')).toBe(false)
      expect(permission.getGrantedPolicy('App.Missing')).toBe(false)
      expect(permission.getGrantedPolicy('App.Read && App.Delete')).toBe(true)
      expect(permission.getGrantedPolicy('App.Read && App.Write')).toBe(false)
      expect(permission.getGrantedPolicy('App.Write || App.Delete')).toBe(true)
      expect(permission.getGrantedPolicy('App.Write || App.Missing')).toBe(false)
      // AND binds tighter than OR in the ported evaluator.
      expect(permission.getGrantedPolicy('App.Write || App.Read && App.Admin')).toBe(true)
    } finally {
      app.dispose()
    }
  })

  it('filters items by requiredPolicy', () => {
    const { app, permission } = setup()
    try {
      const items: DemoItem[] = [
        { name: 'free' },
        { name: 'read', requiredPolicy: 'App.Read' },
        { name: 'write', requiredPolicy: 'App.Write' },
        { name: 'combo', requiredPolicy: 'App.Write || App.Delete' },
      ]
      expect(permission.filterItemsByPolicy(items).map((item) => item.name)).toEqual([
        'free',
        'read',
        'combo',
      ])
    } finally {
      app.dispose()
    }
  })

  it('recomputes policy checks and filtered items when configuration changes', () => {
    const { app, permission } = setup()
    try {
      const config = app.resolve(ABP_CONFIG_STATE)
      const read$ = permission.getGrantedPolicy$('App.Write || App.Read')
      const items: DemoItem[] = [
        { name: 'read', requiredPolicy: 'App.Read' },
        { name: 'delete', requiredPolicy: 'App.Delete' },
      ]
      const filtered$ = permission.filterItemsByPolicy$(items)

      expect(read$.value).toBe(true)
      expect(filtered$.value.map((item) => item.name)).toEqual(['read', 'delete'])

      config.setState({
        auth: { grantedPolicies: { 'App.Read': false, 'App.Delete': false } },
      })
      expect(read$.value).toBe(false)
      expect(filtered$.value).toEqual([])
    } finally {
      app.dispose()
    }
  })
})
