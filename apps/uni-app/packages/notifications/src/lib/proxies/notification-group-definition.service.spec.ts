/* oxlint-disable typescript/no-unsafe-type-assertion -- Narrow injection-token test doubles are intentional in this spec. */
import type { AbpHttp } from '@abp/core'
import { describe, expect, it, vi } from 'vitest'
import {
  ABP_NOTIFICATIONS_REMOTE_SERVICE_NAME,
  AbpNotificationGroupDefinitionService,
} from '../../public-api'

describe('AbpNotificationGroupDefinitionService', () => {
  it('maps notification group definition CRUD and list actions', async () => {
    const get = vi.fn<(url: string, options?: unknown) => Promise<unknown>>()
    const post = vi.fn<(url: string, data?: unknown, options?: unknown) => Promise<unknown>>()
    const put = vi.fn<(url: string, data?: unknown, options?: unknown) => Promise<unknown>>()
    const del = vi.fn<(url: string, options?: unknown) => Promise<unknown>>()
    const http = { get, post, put, delete: del } as unknown as AbpHttp
    const service = new AbpNotificationGroupDefinitionService(http)
    const options = { apiName: ABP_NOTIFICATIONS_REMOTE_SERVICE_NAME }
    const createInput = {
      name: 'Task',
      displayName: 'Task notifications',
      allowSubscriptionToClients: true,
    } as never
    const updateInput = { displayName: 'Task notifications (updated)' } as never
    const listInput = { filter: 'task' }

    await service.create(createInput)
    await service.delete('Task/Group')
    await service.get('Task/Group')
    await service.getList(listInput)
    await service.update('Task/Group', updateInput)

    expect(post.mock.calls).toEqual([
      ['/api/notifications/definitions/groups', createInput, options],
    ])
    expect(del.mock.calls).toEqual([
      ['/api/notifications/definitions/groups/Task%2FGroup', options],
    ])
    expect(get.mock.calls).toEqual([
      ['/api/notifications/definitions/groups/Task%2FGroup', options],
      ['/api/notifications/definitions/groups', { ...options, params: listInput }],
    ])
    expect(put.mock.calls).toEqual([
      ['/api/notifications/definitions/groups/Task%2FGroup', updateInput, options],
    ])
  })
})
