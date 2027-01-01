/* oxlint-disable typescript/no-unsafe-type-assertion -- Narrow injection-token test doubles are intentional in this spec. */
import type { AbpHttp } from '@abp/core'
import { describe, expect, it, vi } from 'vitest'
import { ABP_PLATFORM_REMOTE_SERVICE_NAME, AbpUserFavoriteMenuService } from '../../public-api'

describe('AbpUserFavoriteMenuService', () => {
  it('maps user and current-user favorite menu actions', async () => {
    const get = vi.fn<(url: string, options?: unknown) => Promise<unknown>>()
    const post = vi.fn<(url: string, data?: unknown, options?: unknown) => Promise<unknown>>()
    const put = vi.fn<(url: string, data?: unknown, options?: unknown) => Promise<unknown>>()
    const del = vi.fn<(url: string, options?: unknown) => Promise<unknown>>()
    const http = { get, post, put, delete: del } as unknown as AbpHttp
    const service = new AbpUserFavoriteMenuService(http)
    const input = {} as never
    const options = { apiName: ABP_PLATFORM_REMOTE_SERVICE_NAME }
    const listOptions = { ...options, params: { framework: 'uni-app' } }

    await service.create('user/1', input)
    await service.createMyFavoriteMenu(input)
    await service.delete('user/1', 'menu/1')
    await service.deleteMyFavoriteMenu('menu/1')
    await service.getList('user/1', { framework: 'uni-app' })
    await service.getMyFavoriteMenuList({ framework: 'uni-app' })
    await service.update('user/1', input)
    await service.updateMyFavoriteMenu(input)

    expect(post.mock.calls).toEqual([
      ['/api/platform/menus/favorites/user%2F1', input, options],
      ['/api/platform/menus/favorites/my-favorite-menus', input, options],
    ])
    expect(del.mock.calls).toEqual([
      ['/api/platform/menus/favorites/user%2F1/menu%2F1', options],
      ['/api/platform/menus/favorites/my-favorite-menus/menu%2F1', options],
    ])
    expect(get.mock.calls).toEqual([
      ['/api/platform/menus/favorites/user%2F1', listOptions],
      ['/api/platform/menus/favorites/my-favorite-menus', listOptions],
    ])
    expect(put.mock.calls).toEqual([
      ['/api/platform/menus/favorites/user%2F1', input, options],
      ['/api/platform/menus/favorites/my-favorite-menus', input, options],
    ])
  })
})
