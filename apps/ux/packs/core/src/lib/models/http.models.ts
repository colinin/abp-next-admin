import type { UniappConfig } from '@alova/adapter-uniapp'
import type { AlovaGenerics, AlovaMethodCommonConfig, Method, RequestBody } from 'alova'

/**
 * 直接使用 alova + uni-app 适配器的原生请求配置。
 * apiName 是唯一扩展字段，用于从 AbpEnvironment.apis 中选择 API。
 */
export type AbpRequestConfig = AlovaMethodCommonConfig<
  AlovaGenerics<any, any, UniappConfig>,
  any,
  any
> & {
  apiName?: string
}

export type AbpRequestOptions = Omit<AbpRequestConfig, 'url' | 'method' | 'data'>

/**
 * uni.request 成功回调结果的结构化描述，响应钩子直接处理这个对象。
 * data 保持 unknown，交由响应拦截器按协议解析；对象同时兼容 UniNamespace 的原生响应类型。
 */
export interface AbpRawResponse {
  statusCode: number
  data: unknown
  header?: unknown
  cookies?: string[]
  errMsg?: string
  [key: string]: unknown
}

export type AbpRequestHook = (
  config: AbpRequestConfig,
) => AbpRequestConfig | void | Promise<AbpRequestConfig | void>

export type AbpResponseHook = (
  response: AbpRawResponse,
  method: Method,
) => AbpRawResponse | void | Promise<AbpRawResponse | void>

/** 请求 / 响应钩子，每个阶段可配置单个函数或按顺序执行的数组。 */
export interface AbpHttpInterceptor {
  onRequest?: AbpRequestHook | AbpRequestHook[]
  onResponse?: AbpResponseHook | AbpResponseHook[]
}

/** 跨端 HTTP 服务契约，默认实现是 AlovaHttpService。 */
export interface AbpHttp {
  request<T = unknown>(config: AbpRequestConfig): Promise<T>
  get<T = unknown>(url: string, options?: AbpRequestOptions): Promise<T>
  post<T = unknown>(url: string, data?: RequestBody, options?: AbpRequestOptions): Promise<T>
  put<T = unknown>(url: string, data?: RequestBody, options?: AbpRequestOptions): Promise<T>
  patch<T = unknown>(url: string, data?: RequestBody, options?: AbpRequestOptions): Promise<T>
  delete<T = unknown>(url: string, options?: AbpRequestOptions): Promise<T>
}

/** 后端 ABP WrapResult<TResult> 响应体。 */
export interface AbpResult<TResult = unknown> {
  code: string | number
  message: string
  details?: string | null
  errorData?: Record<string, unknown> | null
  result?: TResult
}

export interface AbpValidationError {
  message: string
  members: string[]
}

export interface AbpRemoteErrorInfo {
  code?: string | null
  message?: string | null
  details?: string | null
  data?: Record<string, unknown> | null
  validationErrors?: AbpValidationError[] | null
}

/** 后端 RemoteServiceErrorResponse 响应体。 */
export interface AbpErrorEnvelope {
  error: AbpRemoteErrorInfo
}
