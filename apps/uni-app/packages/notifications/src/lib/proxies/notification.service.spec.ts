/* oxlint-disable typescript/no-unsafe-type-assertion -- Narrow injection-token test doubles are intentional in this spec. */
import type { AbpHttp } from '@abp/core'
import { describe, expect, it, vi } from 'vitest'
import { ABP_NOTIFICATIONS_REMOTE_SERVICE_NAME, AbpNotificationService } from '../../public-api'

describe('AbpNotificationService', () => {
  it('maps send, template send and assignable definition actions', async () => {
    const get = vi.fn<(url: string, options?: unknown) => Promise<unknown>>()
    const post = vi.fn<(url: string, data?: unknown, options?: unknown) => Promise<unknown>>()
    const http = { get, post } as unknown as AbpHttp
    const service = new AbpNotificationService(http)
    const options = { apiName: ABP_NOTIFICATIONS_REMOTE_SERVICE_NAME }
    const input = { name: 'Task.Assigned', data: { taskId: 1 } } as never
    const templateInput = { name: 'Task.Assigned.Template', culture: 'zh-Hans' } as never

    await service.getAssignableNotifiers()
    await service.getAssignableProviders()
    await service.getAssignableTemplates()
    await service.send(input)
    await service.sendTemplate(templateInput)

    expect(get.mock.calls).toEqual([
      ['/api/notifications/assignables', options],
      ['/api/notifications/assignable-providers', options],
      ['/api/notifications/assignable-templates', options],
    ])
    expect(post.mock.calls).toEqual([
      ['/api/notifications/send', input, options],
      ['/api/notifications/send/template', templateInput, options],
    ])
  })
})
