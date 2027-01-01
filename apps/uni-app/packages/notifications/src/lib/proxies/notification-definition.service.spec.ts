/* oxlint-disable typescript/no-unsafe-type-assertion -- Narrow injection-token test doubles are intentional in this spec. */
import type { AbpHttp } from '@abp/core'
import { describe, expect, it, vi } from 'vitest'
import {
  ABP_NOTIFICATIONS_REMOTE_SERVICE_NAME,
  AbpNotificationContentType,
  AbpNotificationDefinitionService,
  AbpNotificationType,
} from '../../public-api'

describe('AbpNotificationDefinitionService', () => {
  it('maps notification definition CRUD and list actions', async () => {
    const get = vi.fn<(url: string, options?: unknown) => Promise<unknown>>()
    const post = vi.fn<(url: string, data?: unknown, options?: unknown) => Promise<unknown>>()
    const put = vi.fn<(url: string, data?: unknown, options?: unknown) => Promise<unknown>>()
    const del = vi.fn<(url: string, options?: unknown) => Promise<unknown>>()
    const http = { get, post, put, delete: del } as unknown as AbpHttp
    const service = new AbpNotificationDefinitionService(http)
    const options = { apiName: ABP_NOTIFICATIONS_REMOTE_SERVICE_NAME }
    const createInput = {
      name: 'Task.Assigned',
      groupName: 'Task',
      displayName: 'Task assigned',
    } as never
    const updateInput = { displayName: 'Task assigned (updated)' } as never
    const listInput = {
      filter: 'Task',
      groupName: 'Task',
      notificationType: AbpNotificationType.User,
      contentType: AbpNotificationContentType.Text,
      allowSubscriptionToClients: true,
    }

    await service.create(createInput)
    await service.delete('Task/Assigned')
    await service.get('Task/Assigned')
    await service.getList(listInput)
    await service.update('Task/Assigned', updateInput)

    expect(post.mock.calls).toEqual([
      ['/api/notifications/definitions/notifications', createInput, options],
    ])
    expect(del.mock.calls).toEqual([
      ['/api/notifications/definitions/notifications/Task%2FAssigned', options],
    ])
    expect(get.mock.calls).toEqual([
      ['/api/notifications/definitions/notifications/Task%2FAssigned', options],
      ['/api/notifications/definitions/notifications', { ...options, params: listInput }],
    ])
    expect(put.mock.calls).toEqual([
      ['/api/notifications/definitions/notifications/Task%2FAssigned', updateInput, options],
    ])
  })
})
