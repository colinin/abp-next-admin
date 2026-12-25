import AdapterUniapp from '@alova/adapter-uniapp'
import { createAlova } from 'alova'
import type { Method, RequestBody } from 'alova'
import { inject, injectAll, injectable } from 'tsyringe'
import type {
  AbpHttp,
  AbpHttpInterceptor,
  AbpRawResponse,
  AbpRequestConfig,
  AbpRequestHook,
  AbpRequestOptions,
  AbpResponseHook,
} from '../models/http.models'
import { ABP_ENVIRONMENT } from '../tokens/environment.token'
import { ABP_HTTP_ERROR_REPORTER } from '../tokens/http-error-reporter.token'
import { ABP_HTTP_INTERCEPTORS } from '../tokens/http-interceptors.token'
import { withBaseUrl } from '../utils/url'
import type { AbpEnvironmentService } from './environment.service'
import { AbpHttpErrorReporterService } from './http-error-reporter.service'

/** 响应状态不在 200–299 时，在全部响应钩子执行之后抛出的错误。 */
export class HttpStatusError extends Error {
  public readonly statusCode: number
  public readonly response: AbpRawResponse

  public constructor(response: AbpRawResponse) {
    super(`[abp.http] Request failed with status ${response.statusCode}.`)
    this.name = 'HttpStatusError'
    this.statusCode = response.statusCode
    this.response = response
  }
}

interface RequestHookEntry {
  readonly owner: AbpHttpInterceptor
  readonly hook: AbpRequestHook
}

interface ResponseHookEntry {
  readonly owner: AbpHttpInterceptor
  readonly hook: AbpResponseHook
}

function asHooks<T>(hooks: T | T[] | undefined): readonly T[] {
  if (hooks === undefined) {
    return []
  }
  return Array.isArray(hooks) ? hooks : [hooks]
}

function isRawResponse(value: unknown): value is AbpRawResponse {
  return (
    typeof value === 'object' &&
    value !== null &&
    'statusCode' in value &&
    typeof value.statusCode === 'number' &&
    'data' in value
  )
}

function normalizeRawResponse(value: unknown): AbpRawResponse | undefined {
  if (isRawResponse(value)) {
    return value
  }
  if (
    typeof value !== 'object' ||
    value === null ||
    !('statusCode' in value) ||
    typeof value.statusCode !== 'number' ||
    !('tempFilePath' in value)
  ) {
    return undefined
  }
  const statusCode = value.statusCode
  return {
    statusCode,
    data: { tempFilePath: value.tempFilePath, statusCode },
  }
}

/**
 * 基于 alova 与 @alova/adapter-uniapp 的 AbpHttp 实现。
 * 请求地址在发起前拼成绝对 URL，不修改共享 alova 实例的 options，避免并发请求互相干扰。
 */
@injectable()
export class AlovaHttpService implements AbpHttp {
  private readonly requestHooks: readonly RequestHookEntry[]
  private readonly responseHooks: readonly ResponseHookEntry[]
  private readonly send: <T>(config: AbpRequestConfig) => Promise<T>

  public constructor(
    @inject(ABP_ENVIRONMENT) private readonly environment: AbpEnvironmentService,
    @injectAll(ABP_HTTP_INTERCEPTORS) interceptors: readonly AbpHttpInterceptor[],
    @inject(ABP_HTTP_ERROR_REPORTER)
    private readonly errorReporter: AbpHttpErrorReporterService = new AbpHttpErrorReporterService(),
  ) {
    console.log('已注入的拦截器 ---->', interceptors)
    this.requestHooks = interceptors.flatMap((owner) =>
      asHooks(owner.onRequest).map((hook): RequestHookEntry => ({ owner, hook })),
    )
    this.responseHooks = interceptors.flatMap((owner) =>
      asHooks(owner.onResponse).map((hook): ResponseHookEntry => ({ owner, hook })),
    )

    const alova = createAlova({
      cacheFor: null,
      ...AdapterUniapp(),
      responded: {
        onSuccess: async (rawResponse: unknown, method: Method) => {
          const response = normalizeRawResponse(rawResponse)
          if (!response) {
            throw new Error('[abp.http] Unsupported uni-app response shape.')
          }
          return await this.finishResponse(response, method)
        },
      },
    })

    this.send = <T>(config: AbpRequestConfig): Promise<T> => {
      const { apiName, ...nativeConfig } = config
      const url = withBaseUrl(this.environment.getApiUrl(apiName), nativeConfig.url ?? '')
      return alova.Request<T>({ ...nativeConfig, url })
    }
  }

  public async request<T = unknown>(config: AbpRequestConfig): Promise<T> {
    try {
      let current = config
      for (const { owner, hook } of this.requestHooks) {
        const next = await hook.call(owner, current)
        if (next !== undefined) {
          current = next
        }
      }
      return await this.send<T>(current)
    } catch (error) {
      this.errorReporter.reportError(error)
      throw error
    }
  }

  public get<T = unknown>(url: string, options: AbpRequestOptions = {}): Promise<T> {
    return this.request<T>({ ...options, url, method: 'GET' })
  }

  public post<T = unknown>(
    url: string,
    data?: RequestBody,
    options: AbpRequestOptions = {},
  ): Promise<T> {
    return this.request<T>({ ...options, url, method: 'POST', data })
  }

  public put<T = unknown>(
    url: string,
    data?: RequestBody,
    options: AbpRequestOptions = {},
  ): Promise<T> {
    return this.request<T>({ ...options, url, method: 'PUT', data })
  }

  public patch<T = unknown>(
    url: string,
    data?: RequestBody,
    options: AbpRequestOptions = {},
  ): Promise<T> {
    return this.request<T>({ ...options, url, method: 'PATCH', data })
  }

  public delete<T = unknown>(url: string, options: AbpRequestOptions = {}): Promise<T> {
    return this.request<T>({ ...options, url, method: 'DELETE' })
  }

  private async finishResponse(response: AbpRawResponse, method: Method): Promise<unknown> {
    let current = response
    for (const { owner, hook } of this.responseHooks) {
      const next = await hook.call(owner, current, method)
      if (next !== undefined) {
        current = next
      }
    }
    if (current.statusCode < 200 || current.statusCode >= 300) {
      throw new HttpStatusError(current)
    }
    return current.data
  }
}
