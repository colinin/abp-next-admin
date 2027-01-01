/* oxlint-disable typescript/no-unsafe-type-assertion -- Narrow injection-token test doubles are intentional in this spec. */
import type { AbpHttp } from '@abp/core'
import { describe, expect, it, vi } from 'vitest'
import { ABP_PLATFORM_REMOTE_SERVICE_NAME, AbpLayoutService } from '../../public-api'

describe('AbpLayoutService', () => {
  it('maps layout CRUD, all and paginated list actions', async () => {
    const get = vi.fn<(url: string, options?: unknown) => Promise<unknown>>()
    const post = vi.fn<(url: string, data?: unknown, options?: unknown) => Promise<unknown>>()
    const put = vi.fn<(url: string, data?: unknown, options?: unknown) => Promise<unknown>>()
    const del = vi.fn<(url: string, options?: unknown) => Promise<unknown>>()
    const http = { get, post, put, delete: del } as unknown as AbpHttp
    const service = new AbpLayoutService(http)
    const input = {} as never
    const options = { apiName: ABP_PLATFORM_REMOTE_SERVICE_NAME }
    const listInput = {
      filter: 'main',
      framework: 'uni-app',
      sorting: 'name',
      skipCount: 5,
      maxResultCount: 10,
    }

    await service.create(input)
    await service.delete('layout/1')
    await service.get('layout/1')
    await service.getAll()
    await service.getList(listInput)
    await service.update('layout/1', input)

    expect(post.mock.calls).toEqual([['/api/platform/layouts', input, options]])
    expect(del.mock.calls).toEqual([['/api/platform/layouts/layout%2F1', options]])
    expect(get.mock.calls).toEqual([
      ['/api/platform/layouts/layout%2F1', options],
      ['/api/platform/layouts/all', options],
      ['/api/platform/layouts', { ...options, params: listInput }],
    ])
    expect(put.mock.calls).toEqual([['/api/platform/layouts/layout%2F1', input, options]])
  })
})
