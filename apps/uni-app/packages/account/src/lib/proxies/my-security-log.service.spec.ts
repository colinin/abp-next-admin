/* oxlint-disable typescript/no-unsafe-type-assertion -- Narrow injection-token test doubles are intentional in this spec. */
import type { AbpHttp } from '@abp/core'
import { describe, expect, it, vi } from 'vitest'
import { AbpMySecurityLogService } from './my-security-log.service'

describe('AbpMySecurityLogService', () => {
  it('maps security log list, detail and delete methods', async () => {
    const get = vi.fn<(url: string, options?: unknown) => Promise<unknown>>()
    const del = vi.fn<(url: string, options?: unknown) => Promise<unknown>>()
    const http = { get, delete: del } as unknown as AbpHttp
    const service = new AbpMySecurityLogService(http)

    await service.getList({ actionName: 'Login', skipCount: 0, maxResultCount: 20 })
    await service.get('log/1')
    await service.delete('log/1')

    expect(get.mock.calls.map(([url]) => url)).toEqual([
      '/api/account/security-logs',
      '/api/account/security-logs/log%2F1',
    ])
    expect(del.mock.calls.map(([url]) => url)).toEqual(['/api/account/security-logs/log%2F1'])
    expect(get.mock.calls[0]?.[1]).toMatchObject({
      params: { actionName: 'Login', skipCount: 0, maxResultCount: 20 },
    })
  })
})
