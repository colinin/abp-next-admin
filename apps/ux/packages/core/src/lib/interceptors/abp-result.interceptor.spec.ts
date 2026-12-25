import { describe, expect, it } from 'vitest'
import {
  AbpBusinessError,
  AbpResultInterceptor,
  type AbpResult,
  type AbpRawResponse,
} from '../../public-api'

const interceptor = new AbpResultInterceptor()

function response(
  data: unknown,
  header: Record<string, unknown> = { _AbpWrapResult: 'true' },
): AbpRawResponse {
  return {
    statusCode: 200,
    data,
    header,
    cookies: [],
    errMsg: 'request:ok',
  }
}

function captureError(error: unknown): AbpBusinessError {
  expect(error).toBeInstanceOf(AbpBusinessError)
  if (!(error instanceof AbpBusinessError)) {
    throw new Error('Expected AbpBusinessError')
  }
  return error
}

describe('AbpResultInterceptor', () => {
  it('unwraps WrapResult.result when code is zero without mutating the raw response', () => {
    const original = response({
      code: '0',
      message: 'OK',
      result: { id: 9, title: 'demo' },
    })

    const handled = interceptor.onResponse(original)

    expect(handled).not.toBe(original)
    expect(handled.data).toEqual({ id: 9, title: 'demo' })
    expect(handled.header).toBe(original.header)
    expect(original.data).toEqual({ code: '0', message: 'OK', result: { id: 9, title: 'demo' } })
  })

  it('throws AbpBusinessError for a non-zero code and preserves ABP fields', () => {
    const original = response({
      code: 'App:Stock:001',
      message: '库存不足',
      details: 'SKU-42',
      errorData: { sku: 'SKU-42' },
      result: null,
    })
    let failure: unknown
    try {
      interceptor.onResponse(original)
    } catch (error) {
      failure = error
    }

    const error = captureError(failure)
    expect(error.message).toBe('库存不足')
    expect(error.code).toBe('App:Stock:001')
    expect(error.details).toBe('SKU-42')
    expect(error.errorData).toEqual({ sku: 'SKU-42' })
    expect(error.payload satisfies AbpResult).toMatchObject({
      code: 'App:Stock:001',
      result: null,
    })
    expect(error.response).toBe(original)
  })

  it('treats numeric business codes as non-zero failures', () => {
    let failure: unknown
    try {
      interceptor.onResponse(response({ code: 17, message: 'Conflict', result: 'ignored' }))
    } catch (error) {
      failure = error
    }
    expect(captureError(failure).code).toBe(17)
  })

  it('ignores responses without a true _AbpWrapResult header', () => {
    const absent = response({ code: 'E', message: 'payload' }, {})
    const disabled = response({ code: 'E', message: 'payload' }, { _AbpWrapResult: 'false' })

    expect(interceptor.onResponse(absent)).toBe(absent)
    expect(interceptor.onResponse(disabled)).toBe(disabled)
  })

  it('reads JSON strings, boolean headers and PascalCase fields case-insensitively', () => {
    const original = response(
      JSON.stringify({ Code: 0, Message: 'OK', Result: { ok: true }, Details: null }),
      { _abpwrapresult: true },
    )

    const handled = interceptor.onResponse(original)

    expect(handled.data).toEqual({ ok: true })
  })

  it('rejects malformed WrapResult bodies', () => {
    expect(() => interceptor.onResponse(response('not-json'))).toThrow(
      /Invalid _AbpWrapResult response body/,
    )
    expect(() => interceptor.onResponse(response({ code: '0' }))).toThrow(
      /Invalid _AbpWrapResult response body/,
    )
  })
})
