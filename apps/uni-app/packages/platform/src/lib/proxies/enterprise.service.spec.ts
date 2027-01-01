/* oxlint-disable typescript/no-unsafe-type-assertion -- Narrow injection-token test doubles are intentional in this spec. */
import type { AbpHttp } from '@abp/core'
import { describe, expect, it, vi } from 'vitest'
import { ABP_PLATFORM_REMOTE_SERVICE_NAME, AbpEnterpriseService } from '../../public-api'

describe('AbpEnterpriseService', () => {
  it('maps enterprise CRUD and filtered pagination', async () => {
    const get = vi.fn<(url: string, options?: unknown) => Promise<unknown>>()
    const post = vi.fn<(url: string, data?: unknown, options?: unknown) => Promise<unknown>>()
    const put = vi.fn<(url: string, data?: unknown, options?: unknown) => Promise<unknown>>()
    const del = vi.fn<(url: string, options?: unknown) => Promise<unknown>>()
    const http = { get, post, put, delete: del } as unknown as AbpHttp
    const service = new AbpEnterpriseService(http)
    const input = {} as never
    const options = { apiName: ABP_PLATFORM_REMOTE_SERVICE_NAME }
    const listInput = {
      filter: 'labp',
      beginRegistrationDate: '2026-01-01T00:00:00Z',
      endRegistrationDate: '2026-12-31T23:59:59Z',
      beginExpirationDate: '2027-01-01T00:00:00Z',
      endExpirationDate: '2027-12-31T23:59:59Z',
      sorting: 'name',
      skipCount: 0,
      maxResultCount: 10,
    }

    await service.create(input)
    await service.delete('enterprise/1')
    await service.get('enterprise/1')
    await service.getList(listInput)
    await service.update('enterprise/1', input)

    expect(post.mock.calls).toEqual([['/api/platform/enterprise', input, options]])
    expect(del.mock.calls).toEqual([['/api/platform/enterprise/enterprise%2F1', options]])
    expect(get.mock.calls).toEqual([
      ['/api/platform/enterprise/enterprise%2F1', options],
      ['/api/platform/enterprise', { ...options, params: listInput }],
    ])
    expect(put.mock.calls).toEqual([['/api/platform/enterprise/enterprise%2F1', input, options]])
  })
})
