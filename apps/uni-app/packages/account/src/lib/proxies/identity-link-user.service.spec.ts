/* oxlint-disable typescript/no-unsafe-type-assertion -- Narrow injection-token test doubles are intentional in this spec. */
import type { AbpHttp } from '@abp/core'
import { describe, expect, it, vi } from 'vitest'
import { AbpIdentityLinkUserService } from './identity-link-user.service'

describe('AbpIdentityLinkUserService', () => {
  it('maps linked-account methods', async () => {
    const get = vi.fn<(url: string, options?: unknown) => Promise<unknown>>()
    const post = vi.fn<(url: string, data?: unknown, options?: unknown) => Promise<unknown>>()
    const http = { get, post } as unknown as AbpHttp
    const service = new AbpIdentityLinkUserService(http)
    const input = {} as never

    await service.generateLinkLoginToken()
    await service.generateLinkToken()
    await service.getList()
    await service.link(input)
    await service.unlink(input)
    await service.verifyLinkUser(input)
    await service.verifyLinkLoginToken(input)
    await service.verifyLinkToken(input)

    expect(get.mock.calls.map(([url]) => url)).toEqual(['/api/account/link-users'])
    expect(post.mock.calls.map(([url]) => url)).toEqual([
      '/api/account/link-users/generate-link-login-token',
      '/api/account/link-users/generate-link-token',
      '/api/account/link-users/link',
      '/api/account/link-users/unlink',
      '/api/account/link-users/verify-link-user',
      '/api/account/link-users/verify-link-login-token',
      '/api/account/link-users/verify-link-token',
    ])
  })
})
