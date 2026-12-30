/* oxlint-disable typescript/no-unsafe-type-assertion -- Narrow injection-token test doubles are intentional in this spec. */
import type { AbpHttp } from '@abp/core'
import { describe, expect, it, vi } from 'vitest'
import { ABP_IDENTITY_REMOTE_SERVICE_NAME } from '../../public-api'
import { AbpIdentityUserLookupService } from './user-lookup.service'

describe('AbpIdentityUserLookupService', () => {
  it('maps user lookup find, search and count actions', async () => {
    const get = vi.fn<(url: string, options?: unknown) => Promise<unknown>>()
    const http = { get } as unknown as AbpHttp
    const service = new AbpIdentityUserLookupService(http)
    const options = { apiName: ABP_IDENTITY_REMOTE_SERVICE_NAME }
    const searchInput = {
      filter: 'admin',
      maxResultCount: 10,
      skipCount: 0,
      sorting: 'userName',
    }
    const countInput = { filter: 'admin' }

    await service.findById('user/1')
    await service.findByUsername('admin/1')
    await service.search(searchInput)
    await service.count(countInput)

    expect(get.mock.calls).toEqual([
      ['/api/identity/users/lookup/user%2F1', options],
      ['/api/identity/users/lookup/by-username/admin%2F1', options],
      ['/api/identity/users/lookup/search', { ...options, params: searchInput }],
      ['/api/identity/users/lookup/count', { ...options, params: countInput }],
    ])
  })
})
