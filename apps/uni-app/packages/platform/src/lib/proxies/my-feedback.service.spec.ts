/* oxlint-disable typescript/no-unsafe-type-assertion -- Narrow injection-token test doubles are intentional in this spec. */
import type { AbpHttp } from '@abp/core'
import { describe, expect, it, vi } from 'vitest'
import {
  ABP_PLATFORM_REMOTE_SERVICE_NAME,
  AbpFeedbackStatus,
  AbpMyFeedbackService,
} from '../../public-api'

describe('AbpMyFeedbackService', () => {
  it('reads the current user feedback page with filters', async () => {
    const get = vi.fn<(url: string, options?: unknown) => Promise<unknown>>()
    const http = { get } as unknown as AbpHttp
    const service = new AbpMyFeedbackService(http)
    const input = {
      filter: 'profile',
      category: 'question',
      status: AbpFeedbackStatus.Created,
      skipCount: 3,
      maxResultCount: 12,
    }

    await service.getMyFeedbacks(input)

    expect(get.mock.calls).toEqual([
      [
        '/api/platform/my-feedbacks',
        {
          apiName: ABP_PLATFORM_REMOTE_SERVICE_NAME,
          params: input,
        },
      ],
    ])
  })
})
