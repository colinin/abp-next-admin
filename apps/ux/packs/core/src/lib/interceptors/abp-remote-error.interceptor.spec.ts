import { describe, expect, it } from 'vitest'
import { AbpRemoteError, AbpRemoteErrorInterceptor, type AbpRawResponse } from '../../public-api'

const interceptor = new AbpRemoteErrorInterceptor()

function response(
  data: unknown,
  header: Record<string, unknown> = { _AbpErrorFormat: 'true' },
): AbpRawResponse {
  return {
    statusCode: 400,
    data,
    header,
    cookies: [],
    errMsg: 'request:ok',
  }
}

function captureError(action: () => void): AbpRemoteError {
  let failure: unknown
  try {
    action()
  } catch (error) {
    failure = error
  }
  expect(failure).toBeInstanceOf(AbpRemoteError)
  if (!(failure instanceof AbpRemoteError)) {
    throw new Error('Expected AbpRemoteError')
  }
  return failure
}

describe('AbpRemoteErrorInterceptor', () => {
  it('throws AbpRemoteError with code, details, data and validation errors', () => {
    const raw = response({
      error: {
        code: 'App:Order:Invalid',
        message: '订单校验失败',
        details: '请检查表单',
        data: { orderId: 12 },
        validationErrors: [
          { message: '数量必须大于 0', members: ['Count', 'Items.Count'] },
          { message: '缺少客户', members: ['CustomerId'] },
        ],
      },
    })

    const error = captureError(() => interceptor.onResponse(raw))

    expect(error.message).toBe('订单校验失败')
    expect(error.code).toBe('App:Order:Invalid')
    expect(error.details).toBe('请检查表单')
    expect(error.data).toEqual({ orderId: 12 })
    expect(error.validationErrors).toEqual([
      { message: '数量必须大于 0', members: ['Count', 'Items.Count'] },
      { message: '缺少客户', members: ['CustomerId'] },
    ])
    expect(error.envelope.error.code).toBe('App:Order:Invalid')
    expect(error.response).toBe(raw)
  })

  it('decodes JSON strings, PascalCase fields and case-insensitive headers', () => {
    const raw = response(
      JSON.stringify({
        Error: {
          Code: 'Auth:Denied',
          Message: '无权访问',
          Details: null,
          Data: null,
          ValidationErrors: [{ Message: '缺少权限', Members: ['Permissions'] }],
        },
      }),
      { _abperrorformat: true },
    )

    const error = captureError(() => interceptor.onResponse(raw))

    expect(error.message).toBe('无权访问')
    expect(error.code).toBe('Auth:Denied')
    expect(error.validationErrors).toEqual([{ message: '缺少权限', members: ['Permissions'] }])
  })

  it('uses a fallback message when the backend supplies none', () => {
    const error = captureError(() =>
      interceptor.onResponse(response({ error: { code: 'Unknown' } })),
    )
    expect(error.message).toBe('[abp.http] ABP remote service error.')
    expect(error.code).toBe('Unknown')
  })

  it('leaves responses without a true _AbpErrorFormat header unchanged', () => {
    const absent = response({ error: { message: 'payload' } }, {})
    const disabled = response({ error: { message: 'payload' } }, { _AbpErrorFormat: '1' })

    expect(interceptor.onResponse(absent)).toBe(absent)
    expect(interceptor.onResponse(disabled)).toBe(disabled)
  })

  it('rejects malformed error envelopes', () => {
    expect(() => interceptor.onResponse(response({ error: 'not-an-object' }))).toThrow(
      /Invalid _AbpErrorFormat response body/,
    )
    expect(() => interceptor.onResponse(response('invalid-json'))).toThrow(
      /Invalid _AbpErrorFormat response body/,
    )
  })
})
