import { afterEach, describe, expect, it, vi } from 'vitest'
import {
  ABP_CONFIG_STATE,
  ABP_MULTI_TENANCY,
  ABP_SESSION_STATE,
  AbpMultiTenancyService,
  createAbpApp,
  provideAbpCore,
  type AbpEnvironment,
  type AbpRawResponse,
} from '../../public-api'

const ENVIRONMENT: AbpEnvironment = {
  production: false,
  application: { name: 'ABP' },
  apis: { default: { url: 'https://api.example.com' } },
}

describe('AbpMultiTenancyService', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  // oxlint-disable-next-line unicorn/consistent-function-scoping -- test-local helper.
  function stubUniBackend(requested: URL[], options: { tenantFound?: boolean } = {}) {
    const values = new Map<string, unknown>()
    const tenantFound = options.tenantFound ?? true
    vi.stubGlobal('uni', {
      getStorageSync: (key: string) => (values.has(key) ? values.get(key) : ''),
      setStorageSync: (key: string, value: unknown) => {
        values.set(key, value)
      },
      removeStorageSync: (key: string) => {
        values.delete(key)
      },
      clearStorageSync: () => {
        values.clear()
      },
      getStorageInfoSync: () => ({
        keys: [...values.keys()],
        currentSize: 0,
        limitSize: 0,
      }),
      request: (request: { url: string; success?: (response: AbpRawResponse) => void }) => {
        const url = new URL(request.url)
        requested.push(url)
        let data: unknown
        if (url.pathname.startsWith('/api/abp/multi-tenancy/tenants/')) {
          data = tenantFound
            ? {
                success: true,
                tenantId: 'tenant-1',
                name: 'Acme',
                normalizedName: 'ACME',
                isActive: true,
              }
            : { success: false, isActive: false }
        } else if (url.pathname === '/api/abp/application-configuration') {
          data = {
            currentTenant: { id: 'tenant-1', name: 'Acme', isAvailable: true },
            localization: {
              currentCulture: { cultureName: 'en', isRightToLeft: false },
            },
          }
        } else {
          data = {
            currentCulture: { cultureName: 'en', isRightToLeft: false },
            resources: {},
          }
        }
        queueMicrotask(() =>
          request.success?.({
            statusCode: 200,
            data,
            header: {},
            cookies: [],
            errMsg: 'request:ok',
          }),
        )
        return { abort: vi.fn<() => void>() }
      },
    })
  }

  it('sets the session tenant and refreshes app configuration after a lookup', async () => {
    const requested: URL[] = []
    stubUniBackend(requested)
    const app = createAbpApp(provideAbpCore({ environment: ENVIRONMENT }))
    try {
      const tenancy: AbpMultiTenancyService = app.resolve(ABP_MULTI_TENANCY)
      const session = app.resolve(ABP_SESSION_STATE)
      const config = app.resolve(ABP_CONFIG_STATE)

      const result = await tenancy.setTenantByName('Acme')

      expect(result).toMatchObject({
        success: true,
        tenantId: 'tenant-1',
        name: 'Acme',
      })
      expect(session.getTenant()).toEqual({
        id: 'tenant-1',
        name: 'Acme',
        isAvailable: true,
      })
      expect(tenancy.getTenant()).toEqual(session.getTenant())
      expect(tenancy.getTenant$().value?.name).toBe('Acme')
      expect(config.getOne('currentTenant')?.name).toBe('Acme')
      expect(requested.map((url) => url.pathname)).toEqual([
        '/api/abp/multi-tenancy/tenants/by-name/Acme',
        '/api/abp/application-configuration',
        '/api/abp/application-localization',
      ])

      await tenancy.setTenantById('tenant-1')
      expect(requested[3]?.pathname).toBe('/api/abp/multi-tenancy/tenants/by-id/tenant-1')
    } finally {
      app.dispose()
    }
  })

  it('leaves session and configuration untouched when tenant lookup fails', async () => {
    const requested: URL[] = []
    stubUniBackend(requested, { tenantFound: false })
    const app = createAbpApp(provideAbpCore({ environment: ENVIRONMENT }))
    try {
      const tenancy = app.resolve(ABP_MULTI_TENANCY)
      const session = app.resolve(ABP_SESSION_STATE)
      const config = app.resolve(ABP_CONFIG_STATE)
      const result = await tenancy.setTenantByName('Missing')

      expect(result.success).toBe(false)
      expect(session.getTenant()).toBeNull()
      expect(config.getAll()).toEqual({})
      expect(requested.map((url) => url.pathname)).toEqual([
        '/api/abp/multi-tenancy/tenants/by-name/Missing',
      ])
    } finally {
      app.dispose()
    }
  })
})
