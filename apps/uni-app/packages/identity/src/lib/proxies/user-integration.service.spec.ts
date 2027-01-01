/* oxlint-disable typescript/no-unsafe-type-assertion -- Narrow injection-token test doubles are intentional in this spec. */
import type { AbpHttp } from '@abp/core'
import { describe, expect, it, vi } from 'vitest'
import { ABP_IDENTITY_REMOTE_SERVICE_NAME } from '../../public-api'
import { AbpIdentityUserIntegrationService } from './user-integration.service'

describe('AbpIdentityUserIntegrationService', () => {
  it('maps user and role integration actions', async () => {
    const get = vi.fn<(url: string, options?: unknown) => Promise<unknown>>()
    const http = { get } as unknown as AbpHttp
    const service = new AbpIdentityUserIntegrationService(http)
    const options = { apiName: ABP_IDENTITY_REMOTE_SERVICE_NAME }
    const searchInput = {
      filter: 'admin',
      maxResultCount: 10,
      skipCount: 0,
      sorting: 'userName',
    }
    const countInput = { filter: 'admin' }
    const roleSearchInput = {
      filter: 'admin',
      maxResultCount: 10,
      skipCount: 0,
      sorting: 'name',
    }
    const roleCountInput = { filter: 'admin' }

    await service.getRoleNames('user/1')
    await service.findById('user/1')
    await service.findByUsername('admin/1')
    await service.search(searchInput)
    await service.searchByIds(['user/1', 'admin@example.com'])
    await service.count(countInput)
    await service.searchRoles(roleSearchInput)
    await service.searchRolesByNames(['admin', 'auditor/1'])
    await service.countRoles(roleCountInput)

    expect(get.mock.calls).toEqual([
      ['/integration-api/identity/users/user%2F1/role-names', options],
      ['/integration-api/identity/users/user%2F1', options],
      ['/integration-api/identity/users/by-username/admin%2F1', options],
      ['/integration-api/identity/users/search', { ...options, params: searchInput }],
      [
        '/integration-api/identity/users/search/by-ids?ids=user%2F1&ids=admin%40example.com',
        options,
      ],
      ['/integration-api/identity/users/count', { ...options, params: countInput }],
      ['/integration-api/identity/users/search/roles', { ...options, params: roleSearchInput }],
      [
        '/integration-api/identity/users/search/roles/by-names?names=admin&names=auditor%2F1',
        options,
      ],
      ['/integration-api/identity/users/count/roles', { ...options, params: roleCountInput }],
    ])
  })

  it('omits the query string when batch lookup lists are empty', async () => {
    const get = vi.fn<(url: string, options?: unknown) => Promise<unknown>>()
    const http = { get } as unknown as AbpHttp
    const service = new AbpIdentityUserIntegrationService(http)
    const options = { apiName: ABP_IDENTITY_REMOTE_SERVICE_NAME }

    await service.searchByIds([])
    await service.searchRolesByNames([])

    expect(get.mock.calls).toEqual([
      ['/integration-api/identity/users/search/by-ids', options],
      ['/integration-api/identity/users/search/roles/by-names', options],
    ])
  })
})
