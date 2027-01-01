/* oxlint-disable typescript/no-unsafe-type-assertion -- Narrow injection-token test doubles are intentional in this spec. */
import type { AbpHttp } from '@abp/core'
import { describe, expect, it, vi } from 'vitest'
import { ABP_PLATFORM_REMOTE_SERVICE_NAME, AbpDataService } from '../../public-api'

describe('AbpDataService', () => {
  it('maps data dictionary collection and item actions', async () => {
    const get = vi.fn<(url: string, options?: unknown) => Promise<unknown>>()
    const post = vi.fn<(url: string, data?: unknown, options?: unknown) => Promise<unknown>>()
    const put = vi.fn<(url: string, data?: unknown, options?: unknown) => Promise<unknown>>()
    const del = vi.fn<(url: string, options?: unknown) => Promise<unknown>>()
    const http = { get, post, put, delete: del } as unknown as AbpHttp
    const service = new AbpDataService(http)
    const input = {} as never
    const options = { apiName: ABP_PLATFORM_REMOTE_SERVICE_NAME }
    const listInput = {
      filter: 'role',
      sorting: 'name',
      skipCount: 5,
      maxResultCount: 20,
    }

    await service.create(input)
    await service.createItem('data/1', input)
    await service.delete('data/1')
    await service.deleteItem('data/1', 'item/a')
    await service.get('data/1')
    await service.getByName('roles')
    await service.getAll()
    await service.getList(listInput)
    await service.move('data/1', input)
    await service.update('data/1', input)
    await service.updateItem('data/1', 'item/a', input)

    expect(post.mock.calls).toEqual([
      ['/api/platform/datas', input, options],
      ['/api/platform/datas/data%2F1/items', input, options],
    ])
    expect(get.mock.calls).toEqual([
      ['/api/platform/datas/data%2F1', options],
      ['/api/platform/datas/by-name/roles', options],
      ['/api/platform/datas/all', options],
      ['/api/platform/datas', { ...options, params: listInput }],
    ])
    expect(del.mock.calls).toEqual([
      ['/api/platform/datas/data%2F1', options],
      ['/api/platform/datas/data%2F1/items/item%2Fa', options],
    ])
    expect(put.mock.calls).toEqual([
      ['/api/platform/datas/data%2F1/move', input, options],
      ['/api/platform/datas/data%2F1', input, options],
      ['/api/platform/datas/data%2F1/items/item%2Fa', input, options],
    ])
  })
})
