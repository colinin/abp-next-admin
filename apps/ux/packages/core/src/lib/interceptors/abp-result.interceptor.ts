import { injectable } from 'tsyringe'
import type { AbpResult, AbpHttpInterceptor, AbpRawResponse } from '../models/http.models'
import {
  decodeBody,
  isTrueHeader,
  optionalRecord,
  optionalText,
  readField,
  readHeader,
} from './response-reader'

const RESULT_HEADER = '_AbpWrapResult'
const INVALID_RESULT = '[abp.http] Invalid _AbpWrapResult response body.'

/** WrapResult.code 非 0 时的业务异常。 */
export class AbpBusinessError extends Error {
  public readonly code: AbpResult['code']
  public readonly details: AbpResult['details']
  public readonly errorData: AbpResult['errorData']
  public readonly payload: AbpResult
  public readonly response: AbpRawResponse

  public constructor(result: AbpResult, response: AbpRawResponse) {
    super(result.message || `[abp.http] ABP business error (${String(result.code)}).`)
    this.name = 'AbpBusinessError'
    this.code = result.code
    this.details = result.details
    this.errorData = result.errorData
    this.payload = result
    this.response = response
  }
}

function decodeResult(data: unknown): AbpResult | undefined {
  const body = decodeBody(data)
  if (!body) {
    return undefined
  }
  const code = readField(body, 'code')
  const message = readField(body, 'message')
  if ((typeof code !== 'string' && typeof code !== 'number') || typeof message !== 'string') {
    return undefined
  }
  return {
    code,
    message,
    details: optionalText(readField(body, 'details')),
    errorData: optionalRecord(readField(body, 'errorData')),
    result: readField(body, 'result'),
  }
}

/**
 * 当响应头 `_AbpWrapResult: true` 时处理 ABP 的 WrapResult<T>。
 * code 为 0 返回 result，其余抛出 AbpBusinessError。
 */
@injectable()
export class AbpResultInterceptor implements AbpHttpInterceptor {
  public onResponse(response: AbpRawResponse): AbpRawResponse {
    if (!isTrueHeader(readHeader(response, RESULT_HEADER))) {
      return response
    }
    const result = decodeResult(response.data)
    if (!result) {
      throw new Error(INVALID_RESULT)
    }
    if (String(result.code).trim() !== '0') {
      throw new AbpBusinessError(result, response)
    }
    return { ...response, data: result.result }
  }
}
