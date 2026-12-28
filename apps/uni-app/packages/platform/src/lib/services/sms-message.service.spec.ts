/* oxlint-disable typescript/no-unsafe-type-assertion -- Narrow injection-token test doubles are intentional in this spec. */
import type { AbpHttp } from '@abp/core'
import { describe, expect, it, vi } from 'vitest'
import {
  ABP_PLATFORM_REMOTE_SERVICE_NAME,
  AbpMessageStatus,
  AbpSmsMessageService,
} from '../../public-api'

describe('AbpSmsMessageService', () => {
  it('maps SMS message list, detail, delete and send actions', async () => {
    const get = vi.fn<(url: string, options?: unknown) => Promise<unknown>>()
    const post = vi.fn<(url: string, data?: unknown, options?: unknown) => Promise<unknown>>()
    const del = vi.fn<(url: string, options?: unknown) => Promise<unknown>>()
    const http = { get, post, delete: del } as unknown as AbpHttp
    const service = new AbpSmsMessageService(http)
    const options = { apiName: ABP_PLATFORM_REMOTE_SERVICE_NAME }
    const listInput = {
      phoneNumber: '13800000000',
      content: 'verification code',
      status: AbpMessageStatus.Failed,
      beginSendTime: '2026-01-01T00:00:00Z',
      endSendTime: '2026-01-02T00:00:00Z',
      skipCount: 1,
      maxResultCount: 10,
    }

    await service.getList(listInput)
    await service.get('sms/1')
    await service.delete('sms/1')
    await service.send('sms/1')

    expect(get.mock.calls).toEqual([
      ['/api/platform/messages/sms', { ...options, params: listInput }],
      ['/api/platform/messages/sms/sms%2F1', options],
    ])
    expect(del.mock.calls).toEqual([['/api/platform/messages/sms/sms%2F1', options]])
    expect(post.mock.calls).toEqual([
      ['/api/platform/messages/sms/sms%2F1/send', undefined, options],
    ])
  })
})
