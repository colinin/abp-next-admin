/* oxlint-disable typescript/no-unsafe-type-assertion -- Narrow injection-token test doubles are intentional in this spec. */
import type { AbpHttp } from '@abp/core'
import { describe, expect, it, vi } from 'vitest'
import { ABP_NOTIFICATIONS_REMOTE_SERVICE_NAME, AbpMyNotificationService } from '../../public-api'

describe('AbpMyNotificationService', () => {
  it('maps current-user notification delete, get, list and mark-read actions', async () => {
    const get = vi.fn<(url: string, options?: unknown) => Promise<unknown>>()
    const put = vi.fn<(url: string, data?: unknown, options?: unknown) => Promise<unknown>>()
    const del = vi.fn<(url: string, options?: unknown) => Promise<unknown>>()
    const http = { get, put, delete: del } as unknown as AbpHttp
    const service = new AbpMyNotificationService(http)
    const options = { apiName: ABP_NOTIFICATIONS_REMOTE_SERVICE_NAME }
    const input = { idList: ['1', '2'], state: 0 } as never
    const listInput = {
      filter: 'task',
      readState: 1,
      beginCreationTime: '2026-01-01T00:00:00Z',
      endCreationTime: '2026-01-02T00:00:00Z',
      sorting: 'creationTime desc',
      skipCount: 5,
      maxResultCount: 10,
    } as never

    await service.delete(12)
    await service.get(12)
    await service.getList(listInput)
    await service.markReadState(input)

    expect(del.mock.calls).toEqual([['/api/notifications/my-notifilers/12', options]])
    expect(get.mock.calls).toEqual([
      ['/api/notifications/my-notifilers/12', options],
      ['/api/notifications/my-notifilers', { ...options, params: listInput }],
    ])
    expect(put.mock.calls).toEqual([
      ['/api/notifications/my-notifilers/mark-read-state', input, options],
    ])
  })
})
