/* oxlint-disable typescript/no-unsafe-type-assertion -- Narrow injection-token test doubles are intentional in this spec. */
import type { AbpHttp } from '@abp/core'
import { describe, expect, it, vi } from 'vitest'
import {
  ABP_PLATFORM_REMOTE_SERVICE_NAME,
  AbpFeedbackService,
  AbpFeedbackStatus,
} from '../../public-api'

describe('AbpFeedbackService', () => {
  it('maps feedback create, delete, detail and filtered list actions', async () => {
    const get = vi.fn<(url: string, options?: unknown) => Promise<unknown>>()
    const post = vi.fn<(url: string, data?: unknown, options?: unknown) => Promise<unknown>>()
    const del = vi.fn<(url: string, options?: unknown) => Promise<unknown>>()
    const http = { get, post, delete: del } as unknown as AbpHttp
    const service = new AbpFeedbackService(http)
    const input = {} as never
    const options = { apiName: ABP_PLATFORM_REMOTE_SERVICE_NAME }
    const listInput = {
      filter: 'login',
      category: 'bug',
      status: AbpFeedbackStatus.InProgress,
      sorting: 'creationTime desc',
      skipCount: 0,
      maxResultCount: 15,
    }

    await service.create(input)
    await service.delete('feedback/1')
    await service.get('feedback/1')
    await service.getList(listInput)

    expect(post.mock.calls).toEqual([['/api/platform/feedbacks', input, options]])
    expect(del.mock.calls).toEqual([['/api/platform/feedbacks/feedback%2F1', options]])
    expect(get.mock.calls).toEqual([
      ['/api/platform/feedbacks/feedback%2F1', options],
      ['/api/platform/feedbacks', { ...options, params: listInput }],
    ])
  })
})
