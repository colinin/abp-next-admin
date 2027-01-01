/* oxlint-disable typescript/no-unsafe-type-assertion -- Narrow injection-token test doubles are intentional in this spec. */
import type { AbpHttp } from '@abp/core'
import { describe, expect, it, vi } from 'vitest'
import { ABP_IDENTITY_REMOTE_SERVICE_NAME } from '../../public-api'
import { AbpIdentityUserService } from './user.service'

describe('AbpIdentityUserService', () => {
  it('maps ABP and LINGYUN user actions', async () => {
    const get = vi.fn<(url: string, options?: unknown) => Promise<unknown>>()
    const post = vi.fn<(url: string, data?: unknown, options?: unknown) => Promise<unknown>>()
    const put = vi.fn<(url: string, data?: unknown, options?: unknown) => Promise<unknown>>()
    const del = vi.fn<(url: string, options?: unknown) => Promise<unknown>>()
    const http = { get, post, put, delete: del } as unknown as AbpHttp
    const service = new AbpIdentityUserService(http)
    const options = { apiName: ABP_IDENTITY_REMOTE_SERVICE_NAME }
    const listInput = {
      filter: 'admin',
      maxResultCount: 20,
      skipCount: 0,
      sorting: 'userName',
    }
    const createInput = {} as never
    const updateInput = {} as never
    const roleNamesInput = { roleNames: ['admin'] }
    const organizationUnitsInput = { organizationUnitIds: ['ou-1', 'ou-2'] }
    const claimCreateInput = {} as never
    const claimUpdateInput = {
      claimType: 'department',
      claimValue: 'old',
      newClaimValue: 'new',
    }
    const claimDeleteInput = { claimType: 'department', claimValue: 'old' }
    const passwordInput = { password: 'new-password' }
    const twoFactorInput = { enabled: true }

    await service.get('user/1')
    await service.getList(listInput)
    await service.create(createInput)
    await service.update('user/1', updateInput)
    await service.delete('user/1')
    await service.findById('user/1')
    await service.getRoles('user/1')
    await service.getAssignableRoles()
    await service.updateRoles('user/1', roleNamesInput)
    await service.findByUsername('admin/1')
    await service.findByEmail('admin@example.com')
    await service.getOrganizationUnits('user/1')
    await service.setOrganizationUnits('user/1', organizationUnitsInput)
    await service.removeOrganizationUnit('user/1', 'ou/1')
    await service.getClaims('user/1')
    await service.addClaim('user/1', claimCreateInput)
    await service.updateClaim('user/1', claimUpdateInput)
    await service.deleteClaim('user/1', claimDeleteInput)
    await service.changePassword('user/1', passwordInput)
    await service.changeTwoFactorEnabled('user/1', twoFactorInput)
    await service.lock('user/1', 300)
    await service.unlock('user/1')

    expect(get.mock.calls).toEqual([
      ['/api/identity/users/user%2F1', options],
      ['/api/identity/users', { ...options, params: listInput }],
      ['/api/identity/users/by-id/user%2F1', options],
      ['/api/identity/users/user%2F1/roles', options],
      ['/api/identity/users/assignable-roles', options],
      ['/api/identity/users/by-username/admin%2F1', options],
      ['/api/identity/users/by-email/admin%40example.com', options],
      ['/api/identity/users/user%2F1/organization-units', options],
      ['/api/identity/users/user%2F1/claims', options],
    ])
    expect(post.mock.calls).toEqual([
      ['/api/identity/users', createInput, options],
      ['/api/identity/users/user%2F1/claims', claimCreateInput, options],
    ])
    expect(put.mock.calls).toEqual([
      ['/api/identity/users/user%2F1', updateInput, options],
      ['/api/identity/users/user%2F1/roles', roleNamesInput, options],
      ['/api/identity/users/user%2F1/organization-units', organizationUnitsInput, options],
      ['/api/identity/users/user%2F1/claims', claimUpdateInput, options],
      ['/api/identity/users/change-password?id=user%2F1', passwordInput, options],
      ['/api/identity/users/change-two-factor?id=user%2F1', twoFactorInput, options],
      ['/api/identity/users/user%2F1/lock/300', undefined, options],
      ['/api/identity/users/user%2F1/unlock', undefined, options],
    ])
    expect(del.mock.calls).toEqual([
      ['/api/identity/users/user%2F1', options],
      ['/api/identity/users/user%2F1/organization-units/ou%2F1', options],
      ['/api/identity/users/user%2F1/claims', { ...options, params: claimDeleteInput }],
    ])
  })
})
