/* oxlint-disable typescript/no-unsafe-type-assertion -- Narrow injection-token test doubles are intentional in this spec. */
import type { AbpHttp } from '@abp/core'
import { describe, expect, it, vi } from 'vitest'
import { AbpMyClaimService } from './my-claim.service'

describe('AbpMyClaimService', () => {
  it('maps claim state and reset methods with encoded claim types', async () => {
    const get = vi.fn<(url: string, options?: unknown) => Promise<unknown>>()
    const del = vi.fn<(url: string, options?: unknown) => Promise<unknown>>()
    const http = { get, delete: del } as unknown as AbpHttp
    const service = new AbpMyClaimService(http)

    await service.getState('custom/claim')
    await service.reset('custom/claim')

    expect(get.mock.calls.map(([url]) => url)).toEqual([
      '/api/account/my-claim/state/custom%2Fclaim',
    ])
    expect(del.mock.calls.map(([url]) => url)).toEqual([
      '/api/account/my-claim/reset/custom%2Fclaim',
    ])
  })
})
