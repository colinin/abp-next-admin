/* oxlint-disable typescript/no-unsafe-type-assertion -- Narrow injection-token test doubles are intentional in this spec. */
import type { AbpHttp } from '@abp/core'
import { describe, expect, it, vi } from 'vitest'
import { ABP_IDENTITY_REMOTE_SERVICE_NAME } from '../../public-api'
import { AbpIdentityRoleService } from './role.service'

describe('AbpIdentityRoleService', () => {
  it('maps ABP and LINGYUN role actions', async () => {
    const get = vi.fn<(url: string, options?: unknown) => Promise<unknown>>()
    const post = vi.fn<(url: string, data?: unknown, options?: unknown) => Promise<unknown>>()
    const put = vi.fn<(url: string, data?: unknown, options?: unknown) => Promise<unknown>>()
    const del = vi.fn<(url: string, options?: unknown) => Promise<unknown>>()
    const http = { get, post, put, delete: del } as unknown as AbpHttp
    const service = new AbpIdentityRoleService(http)
    const options = { apiName: ABP_IDENTITY_REMOTE_SERVICE_NAME }
    const listInput = {
      filter: 'admin',
      maxResultCount: 20,
      skipCount: 0,
      sorting: 'name',
    }
    const createInput = {} as never
    const updateInput = {} as never
    const organizationUnitsInput = { organizationUnitIds: ['ou-1'] }
    const claimCreateInput = {} as never
    const claimUpdateInput = {
      claimType: 'department',
      claimValue: 'old',
      newClaimValue: 'new',
    }
    const claimDeleteInput = { claimType: 'department', claimValue: 'old' }

    await service.getAll()
    await service.getList(listInput)
    await service.get('role/1')
    await service.create(createInput)
    await service.update('role/1', updateInput)
    await service.delete('role/1')
    await service.getOrganizationUnits('role/1')
    await service.setOrganizationUnits('role/1', organizationUnitsInput)
    await service.removeOrganizationUnit('role/1', 'ou/1')
    await service.getClaims('role/1')
    await service.addClaim('role/1', claimCreateInput)
    await service.updateClaim('role/1', claimUpdateInput)
    await service.deleteClaim('role/1', claimDeleteInput)

    expect(get.mock.calls).toEqual([
      ['/api/identity/roles/all', options],
      ['/api/identity/roles', { ...options, params: listInput }],
      ['/api/identity/roles/role%2F1', options],
      ['/api/identity/roles/role%2F1/organization-units', options],
      ['/api/identity/roles/role%2F1/claims', options],
    ])
    expect(post.mock.calls).toEqual([
      ['/api/identity/roles', createInput, options],
      ['/api/identity/roles/role%2F1/claims', claimCreateInput, options],
    ])
    expect(put.mock.calls).toEqual([
      ['/api/identity/roles/role%2F1', updateInput, options],
      ['/api/identity/roles/role%2F1/organization-units', organizationUnitsInput, options],
      ['/api/identity/roles/role%2F1/claims', claimUpdateInput, options],
    ])
    expect(del.mock.calls).toEqual([
      ['/api/identity/roles/role%2F1', options],
      ['/api/identity/roles/role%2F1/organization-units/ou%2F1', options],
      ['/api/identity/roles/role%2F1/claims', { ...options, params: claimDeleteInput }],
    ])
  })
})
