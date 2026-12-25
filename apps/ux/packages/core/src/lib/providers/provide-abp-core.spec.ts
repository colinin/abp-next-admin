import { afterEach, describe, expect, it, vi } from 'vitest'
import {
  ABP_CLOCK,
  ABP_CONFIG_STATE,
  ABP_ENVIRONMENT,
  ABP_HTML_ENCODING,
  ABP_HTTP,
  ABP_HTTP_ERROR_REPORTER,
  ABP_HTTP_INTERCEPTORS,
  ABP_INJECTOR,
  ABP_INTERNET_CONNECTION,
  ABP_LOCALIZATION,
  ABP_MULTI_TENANCY,
  ABP_PERMISSION,
  ABP_SESSION_STATE,
  ABP_STORAGE,
  ABP_TIME,
  ABP_TIMEZONE,
  AbpConfigStateService,
  AbpEnvironmentService,
  AbpHtmlEncodingService,
  AbpHttpErrorReporterService,
  AbpInternetConnectionService,
  AbpLocalizationService,
  AbpMultiTenancyService,
  AbpPermissionService,
  AbpRemoteErrorInterceptor,
  AbpResultInterceptor,
  AbpSessionStateService,
  AbpTimeService,
  AbpTimezoneService,
  AlovaHttpService,
  SystemClock,
  UniStorageService,
  container,
  createToken,
  createAbpApp,
  defineAbpModule,
  provideAbpCore,
  type AbpEnvironment,
  type AbpHttpInterceptor,
  type AbpRawResponse,
} from '../../public-api'

const ENVIRONMENT: AbpEnvironment = {
  production: false,
  application: { name: 'ABP' },
  apis: { default: { url: 'https://api.example.com' } },
}

const TRACE = createToken<AbpHttpInterceptor>('spec.provide-core.trace')

describe('provideAbpCore', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('registers the default core services and multi-bound interceptors', () => {
    vi.stubGlobal('uni', {
      getStorageSync: () => '',
      getStorageInfoSync: () => ({ keys: [], currentSize: 0, limitSize: 0 }),
    })
    const app = createAbpApp(provideAbpCore({ environment: ENVIRONMENT }))
    try {
      expect(app.modules).toEqual(['@abp/core'])
      expect(app.resolve(ABP_INJECTOR)).toBe(app.injector)
      expect(app.resolve(ABP_CLOCK)).toBeInstanceOf(SystemClock)
      expect(app.resolve(ABP_STORAGE)).toBeInstanceOf(UniStorageService)
      expect(app.resolve(ABP_ENVIRONMENT)).toBeInstanceOf(AbpEnvironmentService)
      expect(app.resolve(ABP_HTTP)).toBeInstanceOf(AlovaHttpService)
      expect(app.resolve(ABP_HTTP)).toBe(app.resolve(ABP_HTTP))
      expect(app.resolve(ABP_HTTP_ERROR_REPORTER)).toBeInstanceOf(AbpHttpErrorReporterService)
      expect(app.resolve(ABP_HTML_ENCODING)).toBeInstanceOf(AbpHtmlEncodingService)
      expect(app.resolve(ABP_INTERNET_CONNECTION)).toBeInstanceOf(AbpInternetConnectionService)
      expect(app.resolve(ABP_SESSION_STATE)).toBeInstanceOf(AbpSessionStateService)
      expect(app.resolve(ABP_CONFIG_STATE)).toBeInstanceOf(AbpConfigStateService)
      expect(app.resolve(ABP_PERMISSION)).toBeInstanceOf(AbpPermissionService)
      expect(app.resolve(ABP_LOCALIZATION)).toBeInstanceOf(AbpLocalizationService)
      expect(app.resolve(ABP_MULTI_TENANCY)).toBeInstanceOf(AbpMultiTenancyService)
      expect(app.resolve(ABP_TIMEZONE)).toBeInstanceOf(AbpTimezoneService)
      expect(app.resolve(ABP_TIME)).toBeInstanceOf(AbpTimeService)

      const interceptors = container.resolveAll(ABP_HTTP_INTERCEPTORS)
      expect(interceptors).toHaveLength(2)
      expect(interceptors[0]).toBeInstanceOf(AbpResultInterceptor)
      expect(interceptors[1]).toBeInstanceOf(AbpRemoteErrorInterceptor)
    } finally {
      app.dispose()
    }
  })

  it('appends a custom interceptor after defaults and reuses its tsyringe instance', async () => {
    const order: string[] = []
    const captured: { url?: string; header?: Record<string, string> } = {}
    const trace: AbpHttpInterceptor = {
      onRequest(config) {
        order.push('trace:request')
        config.headers = { ...config.headers, 'X-Trace': 'trace-1' }
      },
      onResponse(response) {
        order.push('trace:response')
        return { ...response, data: { trace: response.data } }
      },
    }
    vi.stubGlobal('uni', {
      request: (options: {
        url?: string
        header?: Record<string, string>
        success?: (response: AbpRawResponse) => void
      }) => {
        captured.url = options.url
        captured.header = options.header
        const response: AbpRawResponse = {
          statusCode: 200,
          data: { code: '0', message: 'OK', result: { id: 5 } },
          header: { _AbpWrapResult: 'true' },
          cookies: [],
          errMsg: 'request:ok',
        }
        queueMicrotask(() => options.success?.(response))
        return { abort: vi.fn<() => void>() }
      },
    })

    const app = createAbpApp(
      defineAbpModule({
        name: 'spec.trace-interceptor',
        providers: [{ provide: TRACE, useValue: trace }],
      }),
      provideAbpCore({ environment: ENVIRONMENT, interceptors: [TRACE] }),
    )
    try {
      const registered = container.resolveAll(ABP_HTTP_INTERCEPTORS)
      expect(registered).toHaveLength(3)
      expect(registered[2]).toBe(trace)

      const result = await app.resolve(ABP_HTTP).get<{ trace: { id: number } }>('/wrapped')
      expect(result).toEqual({ trace: { id: 5 } })
      expect(order).toEqual(['trace:request', 'trace:response'])
      expect(captured.url).toBe('https://api.example.com/wrapped')
      expect(captured.header).toMatchObject({ 'X-Trace': 'trace-1' })
    } finally {
      app.dispose()
    }
  })

  it('registers no core service unless provideAbpCore() is part of the app', () => {
    const app = createAbpApp()
    try {
      expect(app.injector.has(ABP_INJECTOR)).toBe(true)
      expect(app.injector.has(ABP_CLOCK)).toBe(false)
      expect(app.injector.has(ABP_STORAGE)).toBe(false)
      expect(app.injector.has(ABP_ENVIRONMENT)).toBe(false)
      expect(app.injector.has(ABP_HTTP)).toBe(false)
    } finally {
      app.dispose()
    }
  })

  it('lets a later module override a default service', () => {
    const fixed = new Date('2032-01-02T03:04:05.000Z')
    const fixedClock = { now: () => fixed }
    const app = createAbpApp(
      provideAbpCore({ environment: ENVIRONMENT }),
      defineAbpModule({
        name: 'spec.fixed-clock',
        providers: [{ provide: ABP_CLOCK, useValue: fixedClock }],
      }),
    )
    try {
      expect(app.modules).toEqual(['@abp/core', 'spec.fixed-clock'])
      expect(app.resolve(ABP_CLOCK)).toBe(fixedClock)
      expect(app.resolve(ABP_CLOCK).now()).toBe(fixed)
    } finally {
      app.dispose()
    }
  })
})
