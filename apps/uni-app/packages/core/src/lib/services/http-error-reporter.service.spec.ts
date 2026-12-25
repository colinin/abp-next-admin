import { afterEach, describe, expect, it, vi } from 'vitest'
import {
  AbpEnvironmentService,
  AbpHttpErrorReporterService,
  AlovaHttpService,
  HttpStatusError,
  type AbpRawResponse,
} from '../../public-api'

describe('AbpHttpErrorReporterService', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('tracks reported errors, notifies listeners and can be cleared', () => {
    const reporter = new AbpHttpErrorReporterService()
    const first = new Error('first')
    const second = new Error('second')
    const seen: unknown[] = []
    const stop = reporter.onError((error) => seen.push(error))

    reporter.reportError(first)
    reporter.reportError(second)

    expect(reporter.errors).toEqual([first, second])
    expect(reporter.errors$.value).toEqual([first, second])
    expect(reporter.lastError).toBe(second)
    expect(seen).toEqual([first, second])

    stop()
    reporter.reportError(new Error('ignored'))
    expect(seen).toEqual([first, second])
    reporter.clear()
    expect(reporter.errors).toEqual([])
    expect(reporter.lastError).toBeUndefined()
  })

  it('receives failed Alova HTTP requests from the injected reporter', async () => {
    vi.stubGlobal('uni', {
      request: (options: { success?: (response: AbpRawResponse) => void }) => {
        queueMicrotask(() =>
          options.success?.({
            statusCode: 503,
            data: { message: 'Unavailable' },
            header: {},
            cookies: [],
            errMsg: 'request:ok',
          }),
        )
        return { abort: vi.fn<() => void>() }
      },
    })
    const reporter = new AbpHttpErrorReporterService()
    const environment = new AbpEnvironmentService()
    const http = new AlovaHttpService(environment, [], reporter)

    await expect(http.get('/broken')).rejects.toBeInstanceOf(HttpStatusError)
    expect(reporter.errors).toHaveLength(1)
    expect(reporter.lastError).toBeInstanceOf(HttpStatusError)
    if (!(reporter.lastError instanceof HttpStatusError)) {
      throw new Error('Expected HttpStatusError')
    }
    expect(reporter.lastError.statusCode).toBe(503)
  })
})
