/* oxlint-disable typescript/no-unsafe-type-assertion -- Narrow injection-token test doubles are intentional in this spec. */
import type { AbpHttp } from '@abp/core'
import { describe, expect, it, vi } from 'vitest'
import {
  ABP_PLATFORM_REMOTE_SERVICE_NAME,
  AbpEmailMessageService,
  AbpMailPriority,
  AbpMessageStatus,
} from '../../public-api'

describe('AbpEmailMessageService', () => {
  it('maps email message list, detail, delete and send actions', async () => {
    const get = vi.fn<(url: string, options?: unknown) => Promise<unknown>>()
    const post = vi.fn<(url: string, data?: unknown, options?: unknown) => Promise<unknown>>()
    const del = vi.fn<(url: string, options?: unknown) => Promise<unknown>>()
    const http = { get, post, delete: del } as unknown as AbpHttp
    const service = new AbpEmailMessageService(http)
    const options = { apiName: ABP_PLATFORM_REMOTE_SERVICE_NAME }
    const listInput = {
      filter: 'welcome',
      emailAddress: 'user@example.com',
      content: 'hello',
      from: 'noreply@example.com',
      subject: 'Welcome',
      status: AbpMessageStatus.Sent,
      priority: AbpMailPriority.High,
      beginSendTime: '2026-01-01T00:00:00Z',
      endSendTime: '2026-01-02T00:00:00Z',
      skipCount: 0,
      maxResultCount: 20,
    }

    await service.getList(listInput)
    await service.get('email/1')
    await service.delete('email/1')
    await service.send('email/1')

    expect(get.mock.calls).toEqual([
      ['/api/platform/messages/email', { ...options, params: listInput }],
      ['/api/platform/messages/email/email%2F1', options],
    ])
    expect(del.mock.calls).toEqual([['/api/platform/messages/email/email%2F1', options]])
    expect(post.mock.calls).toEqual([
      ['/api/platform/messages/email/email%2F1/send', undefined, options],
    ])
  })
})
