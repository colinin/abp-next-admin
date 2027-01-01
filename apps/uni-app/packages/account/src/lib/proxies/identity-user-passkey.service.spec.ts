/* oxlint-disable typescript/no-unsafe-type-assertion -- Narrow injection-token test doubles are intentional in this spec. */
import type { AbpHttp } from '@abp/core'
import { describe, expect, it, vi } from 'vitest'
import { AbpIdentityUserPasskeyService } from './identity-user-passkey.service'

describe('AbpIdentityUserPasskeyService', () => {
  it('maps passkey list, CRUD, creation options and registration methods', async () => {
    const get = vi.fn<(url: string, options?: unknown) => Promise<unknown>>()
    const post = vi.fn<(url: string, data?: unknown, options?: unknown) => Promise<unknown>>()
    const put = vi.fn<(url: string, data?: unknown, options?: unknown) => Promise<unknown>>()
    const del = vi.fn<(url: string, options?: unknown) => Promise<unknown>>()
    const http = { get, post, put, delete: del } as unknown as AbpHttp
    const service = new AbpIdentityUserPasskeyService(http)
    const input = {} as never

    await service.getList()
    await service.get('credential/1')
    await service.create(input)
    await service.update('credential/1', input)
    await service.delete('credential/1')
    await service.getCreationOptions()
    await service.register(input)

    expect(get.mock.calls.map(([url]) => url)).toEqual([
      '/api/account/my-passkeys',
      '/api/account/my-passkeys/credential%2F1',
    ])
    expect(post.mock.calls.map(([url]) => url)).toEqual([
      '/api/account/my-passkeys',
      '/api/account/my-passkeys/creation-options',
      '/api/account/my-passkeys/register',
    ])
    expect(put.mock.calls.map(([url]) => url)).toEqual(['/api/account/my-passkeys/credential%2F1'])
    expect(del.mock.calls.map(([url]) => url)).toEqual(['/api/account/my-passkeys/credential%2F1'])
  })
})
