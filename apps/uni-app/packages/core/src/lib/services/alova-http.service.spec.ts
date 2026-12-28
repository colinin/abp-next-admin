import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import {
  AbpBusinessError,
  AbpEnvironmentService,
  AbpHttpErrorReporterService,
  AbpRemoteError,
  AbpRemoteErrorInterceptor,
  AbpResultInterceptor,
  AlovaHttpService,
  HttpStatusError,
  type AbpEnvironment,
  type AbpHttpInterceptor,
  type AbpRawResponse,
  type AbpRequestConfig,
} from '../../public-api'

interface UniRequestOptions {
  readonly url: string
  readonly method?: string
  readonly data?: unknown
  readonly header?: Record<string, string>
  readonly timeout?: number
  readonly success?: (response: AbpRawResponse) => void
  readonly fail?: (error: { errMsg: string }) => void
}

const DEFAULT_ENVIRONMENT: AbpEnvironment = {
  production: false,
  application: { name: 'ABP' },
  apis: {
    default: { url: 'https://api.example.com' },
    secondary: { url: 'https://secondary.example.com/v1' },
  },
}

function rawResponse(
  data: unknown,
  statusCode = 200,
  header: Record<string, unknown> = {},
): AbpRawResponse {
  return {
    statusCode,
    data,
    header,
    cookies: [],
    errMsg: 'request:ok',
  }
}

function createService(
  environment = new AbpEnvironmentService({ environment: DEFAULT_ENVIRONMENT }),
  interceptors: readonly AbpHttpInterceptor[] = [],
): AlovaHttpService {
  return new AlovaHttpService(environment, interceptors)
}

describe('AlovaHttpService', () => {
  let calls: UniRequestOptions[]
  let reply: (options: UniRequestOptions) => AbpRawResponse

  beforeEach(() => {
    calls = []
    reply = () => rawResponse({ ok: true })
    vi.stubGlobal('uni', {
      request: (options: UniRequestOptions) => {
        calls.push(options)
        const response = reply(options)
        queueMicrotask(() => options.success?.(response))
        return { abort: vi.fn<() => void>() }
      },
    })
  })

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('sends GET through uni.request and returns the response body', async () => {
    reply = () => rawResponse({ id: 1, name: 'abp' })
    const service = createService()

    const user = await service.get<{ id: number; name: string }>('/users', {
      params: { id: 1, locale: 'zh-CN' },
      headers: { Authorization: 'Bearer token' },
      timeout: 5000,
    })

    expect(user).toEqual({ id: 1, name: 'abp' })
    expect(calls).toHaveLength(1)
    const request = calls[0]
    const requestUrl = new URL(request?.url ?? '')
    expect(requestUrl.origin + requestUrl.pathname).toBe('https://api.example.com/users')
    expect(requestUrl.searchParams.get('id')).toBe('1')
    expect(requestUrl.searchParams.get('locale')).toBe('zh-CN')
    expect(request?.method).toBe('GET')
    expect(request?.timeout).toBe(5000)
    expect(request?.header).toMatchObject({ Authorization: 'Bearer token' })
  })

  it('provides POST, PUT, PATCH and DELETE helpers', async () => {
    const service = createService()

    await service.post('/items', { title: 'post' })
    await service.put('/items/1', { title: 'put' })
    await service.patch('/items/1', { title: 'patch' })
    await service.delete('/items/1')

    expect(calls.map((call) => call.method)).toEqual(['POST', 'PUT', 'PATCH', 'DELETE'])
    expect(calls[0]?.data).toEqual({ title: 'post' })
    expect(calls[1]?.data).toEqual({ title: 'put' })
    expect(calls[2]?.data).toEqual({ title: 'patch' })
    expect(calls[3]?.url).toBe('https://api.example.com/items/1')
  })

  it('runs request and response hooks in order and can replace config or response', async () => {
    const order: string[] = []
    reply = () => rawResponse({ result: { id: 7 } })
    const first: AbpHttpInterceptor = {
      onRequest(config) {
        order.push(`first:request:${config.method}`)
        config.headers = { ...config.headers, Authorization: 'Bearer token' }
      },
      onResponse(response) {
        order.push('first:response')
        return { ...response, data: { result: { id: 7 } } }
      },
    }
    const second: AbpHttpInterceptor = {
      onRequest: [
        (config) => {
          order.push('second:request:a')
          return { ...config, url: '/v2/users' }
        },
        (config) => {
          order.push('second:request:b')
          config.headers = { ...config.headers, 'X-Trace-Id': 'trace-1' }
        },
      ],
      onResponse: async (response) => {
        order.push('second:response')
        return { ...response, data: { wrapped: response.data } }
      },
    }
    const service = createService(new AbpEnvironmentService({ environment: DEFAULT_ENVIRONMENT }), [
      first,
      second,
    ])

    const result = await service.get<{ wrapped: { result: { id: number } } }>('/users')

    expect(order).toEqual([
      'first:request:GET',
      'second:request:a',
      'second:request:b',
      'first:response',
      'second:response',
    ])
    expect(result).toEqual({ wrapped: { result: { id: 7 } } })
    expect(calls[0]?.url).toBe('https://api.example.com/v2/users')
    expect(calls[0]?.header).toMatchObject({
      Authorization: 'Bearer token',
      'X-Trace-Id': 'trace-1',
    })
  })

  it('runs response hooks on non-2xx responses then throws HttpStatusError', async () => {
    const statuses: number[] = []
    const interceptor: AbpHttpInterceptor = {
      onResponse(response) {
        statuses.push(response.statusCode)
        if (response.statusCode === 401) {
          return { ...response, statusCode: 200, data: 'recovered' }
        }
        return undefined
      },
    }
    const service = createService(undefined, [interceptor])

    reply = () => rawResponse({ message: 'Unauthorized' }, 401)
    await expect(service.get<string>('/secure')).resolves.toBe('recovered')

    reply = () => rawResponse({ message: 'Unavailable' }, 503)
    let failure: unknown
    try {
      await service.get('/broken')
    } catch (error) {
      failure = error
    }
    expect(statuses).toEqual([401, 503])
    expect(failure).toBeInstanceOf(HttpStatusError)
    if (!(failure instanceof HttpStatusError)) {
      throw new Error('Expected HttpStatusError')
    }
    expect(failure.statusCode).toBe(503)
    expect(failure.response.statusCode).toBe(503)
    expect(failure.response.data).toEqual({ message: 'Unavailable' })
  })

  it('resolves each request base URL without racing concurrent apiName values', async () => {
    const environment = new AbpEnvironmentService({ environment: DEFAULT_ENVIRONMENT })
    const service = createService(environment, [
      {
        onRequest: async (config) => {
          await Promise.resolve()
          return config
        },
      },
    ])
    reply = (options) => rawResponse({ requestedUrl: options.url })

    const [primary, secondary, missing] = await Promise.all([
      service.get<{ requestedUrl: string }>('/users'),
      service.get<{ requestedUrl: string }>('/reports', {
        apiName: 'secondary',
        params: { page: 2 },
      }),
      service.get<{ requestedUrl: string }>('/fallback', { apiName: 'unknown' }),
    ])

    expect(primary.requestedUrl).toBe('https://api.example.com/users')
    expect(secondary.requestedUrl).toBe('https://secondary.example.com/v1/reports?page=2')
    expect(missing.requestedUrl).toBe('https://api.example.com/fallback')

    environment.set({
      ...DEFAULT_ENVIRONMENT,
      apis: {
        ...DEFAULT_ENVIRONMENT.apis,
        secondary: { url: 'https://next.example.com' },
      },
    })
    await service.get('/reports', { apiName: 'secondary' })
    expect(calls[3]?.url).toBe('https://next.example.com/reports')

    await service.get('https://absolute.example.com/ping')
    expect(calls[4]?.url).toBe('https://absolute.example.com/ping')
  })

  it('passes native config to hooks and does not cache GET responses by default', async () => {
    const seen: AbpRequestConfig[] = []
    const config: AbpRequestConfig = {
      url: '/native',
      method: 'GET',
      params: { page: 1 },
      headers: { 'X-Source': 'spec' },
      timeout: 3000,
      meta: { trace: true },
      apiName: 'default',
    }
    const service = createService(undefined, [
      {
        onRequest: (incoming) => {
          seen.push(incoming)
        },
      },
    ])

    await service.request(config)
    await service.request(config)

    expect(seen[0]).toBe(config)
    expect(calls).toHaveLength(2)
    expect(calls[0]?.url).toBe('https://api.example.com/native?page=1')
    expect(calls[0]?.timeout).toBe(3000)
    expect(calls[0] ? calls[0].header?.['X-Source'] : undefined).toBe('spec')
  })

  it('normalizes uni.downloadFile responses into a data payload', async () => {
    const downloads: Array<{ url: string }> = []
    vi.stubGlobal('uni', {
      request: () => ({ abort: () => {} }),
      downloadFile: (options: {
        url: string
        success?: (response: { statusCode: number; tempFilePath: string; errMsg: string }) => void
      }) => {
        downloads.push(options)
        queueMicrotask(() =>
          options.success?.({
            statusCode: 200,
            tempFilePath: '/tmp/avatar.png',
            errMsg: 'downloadFile:ok',
          }),
        )
        return { abort: vi.fn<() => void>() }
      },
    })
    const service = createService()

    const result = await service.get<{ tempFilePath: string; statusCode: number }>(
      '/api/account/my-profile/picture',
      { requestType: 'download' },
    )

    expect(result).toEqual({ tempFilePath: '/tmp/avatar.png', statusCode: 200 })
    expect(downloads[0]?.url).toBe('https://api.example.com/api/account/my-profile/picture')
  })

  it('propagates response interceptor errors unchanged and reports the same instance', async () => {
    const failure = new Error('interceptor failed')
    const reporter = new AbpHttpErrorReporterService()
    const service = new AlovaHttpService(
      new AbpEnvironmentService({ environment: DEFAULT_ENVIRONMENT }),
      [
        {
          onResponse() {
            throw failure
          },
        },
      ],
      reporter,
    )

    await expect(service.get('/failure')).rejects.toBe(failure)
    expect(reporter.lastError).toBe(failure)
  })

  it('propagates AbpBusinessError with its payload and response', async () => {
    reply = () =>
      rawResponse(
        {
          code: '01101',
          message: '请勿重复发送邮件,在 60 秒 后再试!',
          details: null,
          errorData: {
            PolicyName: 'SendEmailCode',
            MaxCount: 1,
            CurrentCount: 1,
            RemainingCount: 0,
            RetryAfterSeconds: 59,
          },
          result: null,
        },
        200,
        { _AbpWrapResult: 'true', 'retry-after': '60' },
      )
    const service = createService(undefined, [
      new AbpResultInterceptor(),
      new AbpRemoteErrorInterceptor(),
    ])

    let failure: unknown
    try {
      await service.get('/api/account/my-profile/send-email-change-code')
    } catch (error) {
      failure = error
    }

    expect(failure).toBeInstanceOf(AbpBusinessError)
    if (!(failure instanceof AbpBusinessError)) {
      throw new Error('Expected AbpBusinessError')
    }
    expect(failure.name).toBe('AbpBusinessError')
    expect(failure.code).toBe('01101')
    expect(failure.message).toBe('请勿重复发送邮件,在 60 秒 后再试!')
    expect(failure.errorData).toMatchObject({
      PolicyName: 'SendEmailCode',
      RetryAfterSeconds: 59,
    })
    expect(failure.payload.result).toBeNull()
    expect(failure.response.statusCode).toBe(200)
    expect(failure.response.header).toMatchObject({
      _AbpWrapResult: 'true',
      'retry-after': '60',
    })
  })

  it('propagates AbpRemoteError with its remote error fields', async () => {
    reply = () =>
      rawResponse(
        {
          error: {
            code: 'Volo.Abp.Identity:020009',
            message: 'You cannot modify your email binding information!',
            details: 'details',
            data: { RetryAfterSeconds: 60 },
            validationErrors: [{ message: 'Invalid', members: ['newEmail'] }],
          },
        },
        429,
        { _AbpErrorFormat: 'true', 'retry-after': '60' },
      )
    const service = createService(undefined, [
      new AbpResultInterceptor(),
      new AbpRemoteErrorInterceptor(),
    ])

    let failure: unknown
    try {
      await service.get('/remote-error')
    } catch (error) {
      failure = error
    }

    expect(failure).toBeInstanceOf(AbpRemoteError)
    if (!(failure instanceof AbpRemoteError)) {
      throw new Error('Expected AbpRemoteError')
    }
    expect(failure.name).toBe('AbpRemoteError')
    expect(failure.code).toBe('Volo.Abp.Identity:020009')
    expect(failure.message).toBe('You cannot modify your email binding information!')
    expect(failure.details).toBe('details')
    expect(failure.data).toEqual({ RetryAfterSeconds: 60 })
    expect(failure.validationErrors).toEqual([{ message: 'Invalid', members: ['newEmail'] }])
    expect(failure.response.statusCode).toBe(429)
  })
})
