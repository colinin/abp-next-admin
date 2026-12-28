/* oxlint-disable typescript/no-unsafe-type-assertion -- Narrow injection-token test doubles are intentional in this spec. */
import type { AbpHttp } from '@abp/core'
import { describe, expect, it, vi } from 'vitest'
import { ABP_PLATFORM_REMOTE_SERVICE_NAME, AbpFeedbackAttachmentService } from '../../public-api'

describe('AbpFeedbackAttachmentService', () => {
  it('maps attachment download, upload and delete with uni-app file adapters', async () => {
    const get = vi.fn<(url: string, options?: unknown) => Promise<unknown>>()
    const post = vi.fn<(url: string, data?: unknown, options?: unknown) => Promise<unknown>>()
    const del = vi.fn<(url: string, options?: unknown) => Promise<unknown>>()
    const http = { get, post, delete: del } as unknown as AbpHttp
    const service = new AbpFeedbackAttachmentService(http)
    const options = { apiName: ABP_PLATFORM_REMOTE_SERVICE_NAME }

    await service.get('feedback/1', 'attachment/v1.png')
    await service.upload('/tmp/feedback.png')
    await service.delete('feedback/1', 'attachment/v1.png')

    expect(get.mock.calls).toEqual([
      [
        '/api/platform/feedbacks/feedback%2F1/attachments/attachment%2Fv1.png',
        { ...options, requestType: 'download' },
      ],
    ])
    expect(post.mock.calls).toEqual([
      [
        '/api/platform/feedbacks/attachments/upload',
        { name: 'file', filePath: '/tmp/feedback.png' },
        { ...options, requestType: 'upload' },
      ],
    ])
    expect(del.mock.calls).toEqual([
      ['/api/platform/feedbacks/feedback%2F1/attachments/attachment%2Fv1.png', options],
    ])
  })
})
