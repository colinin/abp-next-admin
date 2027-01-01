/* oxlint-disable typescript/no-unsafe-type-assertion -- Narrow injection-token test doubles are intentional in this spec. */
import type { AbpHttp } from '@abp/core'
import { describe, expect, it, vi } from 'vitest'
import { ABP_PLATFORM_REMOTE_SERVICE_NAME, AbpMenuService } from '../../public-api'

describe('AbpMenuService', () => {
  it('maps menu CRUD, all, current-user and paginated queries', async () => {
    const get = vi.fn<(url: string, options?: unknown) => Promise<unknown>>()
    const post = vi.fn<(url: string, data?: unknown, options?: unknown) => Promise<unknown>>()
    const put = vi.fn<(url: string, data?: unknown, options?: unknown) => Promise<unknown>>()
    const del = vi.fn<(url: string, options?: unknown) => Promise<unknown>>()
    const http = { get, post, put, delete: del } as unknown as AbpHttp
    const service = new AbpMenuService(http)
    const input = {} as never
    const options = { apiName: ABP_PLATFORM_REMOTE_SERVICE_NAME }
    const allInput = {
      framework: 'uni-app',
      filter: 'home',
      reverse: true,
      parentId: 'parent/1',
      sorting: 'name',
      layoutId: 'layout/1',
    }
    const listInput = {
      framework: 'uni-app',
      filter: 'home',
      parentId: 'parent/1',
      layoutId: 'layout/1',
      skipCount: 5,
      maxResultCount: 10,
    }

    await service.getCurrentUserMenus({ framework: 'uni-app' })
    await service.get('menu/1')
    await service.getAll(allInput)
    await service.getList(listInput)
    await service.create(input)
    await service.update('menu/1', input)
    await service.delete('menu/1')

    expect(get.mock.calls).toEqual([
      ['/api/platform/menus/by-current-user', { ...options, params: { framework: 'uni-app' } }],
      ['/api/platform/menus/menu%2F1', options],
      ['/api/platform/menus/all', { ...options, params: allInput }],
      ['/api/platform/menus', { ...options, params: listInput }],
    ])
    expect(post.mock.calls).toEqual([['/api/platform/menus', input, options]])
    expect(put.mock.calls).toEqual([['/api/platform/menus/menu%2F1', input, options]])
    expect(del.mock.calls).toEqual([['/api/platform/menus/menu%2F1', options]])
  })

  it('maps user and role menu assignment and route-based lookups', async () => {
    const get = vi.fn<(url: string, options?: unknown) => Promise<unknown>>()
    const post = vi.fn<(url: string, data?: unknown, options?: unknown) => Promise<unknown>>()
    const put = vi.fn<(url: string, data?: unknown, options?: unknown) => Promise<unknown>>()
    const http = { get, post, put } as unknown as AbpHttp
    const service = new AbpMenuService(http)
    const options = { apiName: ABP_PLATFORM_REMOTE_SERVICE_NAME }
    const userMenuInput = { userId: 'user/1', menuIds: ['menu/1'], framework: 'uni-app' }
    const userStartupInput = { userId: 'user/1', framework: 'uni-app' }
    const roleMenuInput = { roleName: 'Admin', menuIds: ['menu/1'], framework: 'uni-app' }
    const roleStartupInput = { roleName: 'Admin', framework: 'uni-app' }
    const roleListInput = { role: 'role/1', framework: 'uni app' }

    await service.setUserMenus(userMenuInput)
    await service.setUserStartup('menu/1', userStartupInput)
    await service.getUserMenus({
      userId: 'user/1',
      roles: ['admin', 'user&ops'],
      framework: 'uni app',
    })
    await service.getUserMenusByUserId('user/1', 'uni app')
    await service.setRoleMenus(roleMenuInput)
    await service.setRoleStartup('menu/1', roleStartupInput)
    await service.getRoleMenus(roleListInput)
    await service.getRoleMenusByRole('role/1', 'uni app')

    expect(get.mock.calls).toEqual([
      [
        '/api/platform/menus/by-user?userId=user%2F1&roles=admin&roles=user%26ops&framework=uni%20app',
        options,
      ],
      ['/api/platform/menus/by-user/user%2F1/uni%20app', options],
      ['/api/platform/menus/by-role', { ...options, params: roleListInput }],
      ['/api/platform/menus/by-role/role%2F1/uni%20app', options],
    ])
    expect(post).not.toHaveBeenCalled()
    expect(put.mock.calls).toEqual([
      ['/api/platform/menus/by-user', userMenuInput, options],
      ['/api/platform/menus/startup/menu%2F1/by-user', userStartupInput, options],
      ['/api/platform/menus/by-role', roleMenuInput, options],
      ['/api/platform/menus/startup/menu%2F1/by-role', roleStartupInput, options],
    ])
  })
})
