/* oxlint-disable typescript/no-unsafe-type-assertion -- Narrow injection-token test doubles are intentional in this spec. */
import type { AbpHttp } from '@abp/core'
import { describe, expect, it, vi } from 'vitest'
import {
  ABP_NOTIFICATIONS_REMOTE_SERVICE_NAME,
  AbpNotificationSendRecordService,
} from '../../public-api'

describe('AbpNotificationSendRecordService', () => {
  it('maps send-record delete, list and re-send actions', async () => {
    const get = vi.fn<(url: string, options?: unknown) => Promise<unknown>>()
    const post = vi.fn<(url: string, data?: unknown, options?: unknown) => Promise<unknown>>()
    const del = vi.fn<(url: string, options?: unknown) => Promise<unknown>>()
    const http = { get, post, delete: del } as unknown as AbpHttp
    const service = new AbpNotificationSendRecordService(http)
    const options = { apiName: ABP_NOTIFICATIONS_REMOTE_SERVICE_NAME }
    const listInput = {
      provider: 'SignalR',
      beginSendTime: '2026-01-01T00:00:00Z',
      endSendTime: '2026-01-02T00:00:00Z',
      userId: '7a1b5c50-30f1-4d3f-9a67-18a8a2f2c1a1',
      notificationName: 'Task.Assigned',
      state: 2,
      sorting: 'sendTime desc',
      skipCount: 0,
      maxResultCount: 10,
    } as never

    await service.delete(7)
    await service.getList(listInput)
    await service.reSend(7)

    expect(del.mock.calls).toEqual([['/api/notifications/send-records/7', options]])
    expect(get.mock.calls).toEqual([
      ['/api/notifications/send-records', { ...options, params: listInput }],
    ])
    expect(post.mock.calls).toEqual([
      ['/api/notifications/send-records/7/re-send', undefined, options],
    ])
  })
})
