/* oxlint-disable typescript/no-unsafe-type-assertion -- Narrow injection-token test doubles are intentional in this spec. */
import type { AbpHttp } from '@abp/core'
import { describe, expect, it, vi } from 'vitest'
import { ABP_NOTIFICATIONS_REMOTE_SERVICE_NAME, AbpMySubscriptionService } from '../../public-api'

describe('AbpMySubscriptionService', () => {
  it('maps subscription list, query, subscribe and unsubscribe actions', async () => {
    const get = vi.fn<(url: string, options?: unknown) => Promise<unknown>>()
    const post = vi.fn<(url: string, data?: unknown, options?: unknown) => Promise<unknown>>()
    const del = vi.fn<(url: string, options?: unknown) => Promise<unknown>>()
    const http = { get, post, delete: del } as unknown as AbpHttp
    const service = new AbpMySubscriptionService(http)
    const options = { apiName: ABP_NOTIFICATIONS_REMOTE_SERVICE_NAME }
    const byName = { name: 'Task/Assigned', provider: 'SignalR' } as never
    const pagedInput = {
      provider: 'SignalR',
      sorting: 'creationTime desc',
      skipCount: 0,
      maxResultCount: 10,
    } as never

    await service.getAllList()
    await service.getList(pagedInput)
    await service.isSubscribed(byName)
    await service.subscribe(byName)
    await service.unSubscribe(byName)

    expect(get.mock.calls).toEqual([
      ['/api/notifications/my-subscribes/all', options],
      ['/api/notifications/my-subscribes', { ...options, params: pagedInput }],
      [
        '/api/notifications/my-subscribes/is-subscribed/Task%2FAssigned',
        { ...options, params: { provider: 'SignalR' } },
      ],
    ])
    expect(post.mock.calls).toEqual([['/api/notifications/my-subscribes', byName, options]])
    expect(del.mock.calls).toEqual([
      [
        '/api/notifications/my-subscribes',
        {
          ...options,
          params: { name: 'Task/Assigned', provider: 'SignalR' },
        },
      ],
    ])
  })
})
