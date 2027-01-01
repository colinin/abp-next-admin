/* oxlint-disable typescript/no-unsafe-type-assertion -- Narrow injection-token test doubles are intentional in this spec. */
import type { AbpHttp } from '@abp/core'
import { describe, expect, it, vi } from 'vitest'
import { ABP_IDENTITY_REMOTE_SERVICE_NAME } from '../../public-api'
import { AbpIdentityOrganizationUnitService } from './organization-unit.service'

describe('AbpIdentityOrganizationUnitService', () => {
  it('maps organization unit CRUD, tree and member actions', async () => {
    const get = vi.fn<(url: string, options?: unknown) => Promise<unknown>>()
    const post = vi.fn<(url: string, data?: unknown, options?: unknown) => Promise<unknown>>()
    const put = vi.fn<(url: string, data?: unknown, options?: unknown) => Promise<unknown>>()
    const del = vi.fn<(url: string, options?: unknown) => Promise<unknown>>()
    const http = { get, post, put, delete: del } as unknown as AbpHttp
    const service = new AbpIdentityOrganizationUnitService(http)
    const options = { apiName: ABP_IDENTITY_REMOTE_SERVICE_NAME }
    const createInput = {} as never
    const childrenInput = { id: 'ou/1', recursive: true }
    const listInput = {
      filter: 'ops',
      maxResultCount: 20,
      skipCount: 0,
      sorting: 'displayName',
    }
    const unaddedRoleInput = { filter: 'admin', maxResultCount: 5 }
    const roleListInput = { maxResultCount: 5, skipCount: 0, sorting: 'name' }
    const unaddedUserInput = { filter: 'admin', maxResultCount: 5 }
    const userListInput = { filter: 'admin', maxResultCount: 10 }
    const addUsersInput = { userIds: ['user-1'] }
    const addRolesInput = { roleIds: ['role-1'] }
    const moveInput = { parentId: 'parent/1' }
    const updateInput = { displayName: 'New name' }

    await service.create(createInput)
    await service.delete('ou/1')
    await service.findChildren(childrenInput)
    await service.get('ou/1')
    await service.getRootList()
    await service.getLastChildOrNull('ou/1')
    await service.getAll()
    await service.getList(listInput)
    await service.getRoleNames('ou/1')
    await service.getUnaddedRoles('ou/1', unaddedRoleInput)
    await service.getRoles('ou/1', roleListInput)
    await service.getUnaddedUsers('ou/1', unaddedUserInput)
    await service.getUsers('ou/1', userListInput)
    await service.addUsers('ou/1', addUsersInput)
    await service.addRoles('ou/1', addRolesInput)
    await service.move('ou/1', moveInput)
    await service.update('ou/1', updateInput)

    expect(get.mock.calls).toEqual([
      ['/api/identity/organization-units/find-children', { ...options, params: childrenInput }],
      ['/api/identity/organization-units/ou%2F1', options],
      ['/api/identity/organization-units/root-node', options],
      [
        '/api/identity/organization-units/last-children',
        { ...options, params: { parentId: 'ou/1' } },
      ],
      ['/api/identity/organization-units/all', options],
      ['/api/identity/organization-units', { ...options, params: listInput }],
      ['/api/identity/organization-units/ou%2F1/role-names', options],
      [
        '/api/identity/organization-units/ou%2F1/unadded-roles',
        { ...options, params: unaddedRoleInput },
      ],
      ['/api/identity/organization-units/ou%2F1/roles', { ...options, params: roleListInput }],
      [
        '/api/identity/organization-units/ou%2F1/unadded-users',
        { ...options, params: unaddedUserInput },
      ],
      ['/api/identity/organization-units/ou%2F1/users', { ...options, params: userListInput }],
    ])
    expect(post.mock.calls).toEqual([
      ['/api/identity/organization-units', createInput, options],
      ['/api/identity/organization-units/ou%2F1/users', addUsersInput, options],
      ['/api/identity/organization-units/ou%2F1/roles', addRolesInput, options],
    ])
    expect(put.mock.calls).toEqual([
      ['/api/identity/organization-units/ou%2F1/move', moveInput, options],
      ['/api/identity/organization-units/ou%2F1', updateInput, options],
    ])
    expect(del.mock.calls).toEqual([['/api/identity/organization-units/ou%2F1', options]])
  })
})
