/* oxlint-disable typescript/no-unsafe-type-assertion -- Narrow injection-token test doubles are intentional in this spec. */
import type { AbpHttp } from '@abp/core'
import { describe, expect, it, vi } from 'vitest'
import { ABP_IDENTITY_REMOTE_SERVICE_NAME } from '../../public-api'
import { AbpIdentityClaimTypeService } from './claim-type.service'

describe('AbpIdentityClaimTypeService', () => {
  it('maps claim type CRUD and active list actions', async () => {
    const get = vi.fn<(url: string, options?: unknown) => Promise<unknown>>()
    const post = vi.fn<(url: string, data?: unknown, options?: unknown) => Promise<unknown>>()
    const put = vi.fn<(url: string, data?: unknown, options?: unknown) => Promise<unknown>>()
    const del = vi.fn<(url: string, options?: unknown) => Promise<unknown>>()
    const http = { get, post, put, delete: del } as unknown as AbpHttp
    const service = new AbpIdentityClaimTypeService(http)
    const options = { apiName: ABP_IDENTITY_REMOTE_SERVICE_NAME }
    const createInput = {} as never
    const updateInput = {} as never
    const listInput = {
      filter: 'department',
      maxResultCount: 10,
      skipCount: 0,
      sorting: 'name',
    }

    await service.create(createInput)
    await service.delete('claim-type/1')
    await service.getActiveList()
    await service.get('claim-type/1')
    await service.getList(listInput)
    await service.update('claim-type/1', updateInput)

    expect(get.mock.calls).toEqual([
      ['/api/identity/claim-types/actived-list', options],
      ['/api/identity/claim-types/claim-type%2F1', options],
      ['/api/identity/claim-types', { ...options, params: listInput }],
    ])
    expect(post.mock.calls).toEqual([['/api/identity/claim-types', createInput, options]])
    expect(put.mock.calls).toEqual([
      ['/api/identity/claim-types/claim-type%2F1', updateInput, options],
    ])
    expect(del.mock.calls).toEqual([['/api/identity/claim-types/claim-type%2F1', options]])
  })
})
