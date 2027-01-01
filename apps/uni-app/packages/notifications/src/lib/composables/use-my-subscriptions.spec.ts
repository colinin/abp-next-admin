/* oxlint-disable typescript/no-unsafe-type-assertion -- Narrow injection-token test doubles are intentional in this spec. */
import { container } from '@abp/core'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import {
  ABP_MY_SUBSCRIPTION,
  ABP_NOTIFICATION,
  AbpNotificationContentType,
  AbpNotificationLifetime,
  AbpNotificationType,
  useMySubscriptions,
  type AbpMySubscriptionService,
  type AbpNotificationDto,
  type AbpNotificationGroupDto,
  type AbpNotificationService,
} from '../../public-api'

function createNotification(
  name: string,
  displayName: string,
  providers: string[] = [],
): AbpNotificationDto {
  return {
    name,
    displayName,
    providers,
    lifetime: AbpNotificationLifetime.Persistent,
    type: AbpNotificationType.User,
    contentType: AbpNotificationContentType.Text,
  }
}

function createGroup(
  name: string,
  displayName: string,
  notifications: AbpNotificationDto[],
): AbpNotificationGroupDto {
  return { name, displayName, notifications }
}

function createDeferred<T>() {
  let resolve!: (value: T) => void
  const promise = new Promise<T>((res) => {
    resolve = res
  })
  return { promise, resolve }
}

function setup() {
  const getAllList = vi.fn<AbpMySubscriptionService['getAllList']>()
  const subscribe = vi.fn<AbpMySubscriptionService['subscribe']>()
  const unSubscribe = vi.fn<AbpMySubscriptionService['unSubscribe']>()
  const getAssignableNotifiers = vi.fn<AbpNotificationService['getAssignableNotifiers']>()
  const getAssignableProviders = vi.fn<AbpNotificationService['getAssignableProviders']>()
  container.registerInstance(ABP_MY_SUBSCRIPTION, {
    getAllList,
    subscribe,
    unSubscribe,
  } as unknown as AbpMySubscriptionService)
  container.registerInstance(ABP_NOTIFICATION, {
    getAssignableNotifiers,
    getAssignableProviders,
  } as unknown as AbpNotificationService)
  return {
    getAllList,
    subscribe,
    unSubscribe,
    getAssignableNotifiers,
    getAssignableProviders,
  }
}

describe('useMySubscriptions', () => {
  beforeEach(() => {
    container.reset()
  })

  afterEach(() => {
    container.reset()
  })

  it('loads providers, groups and subscriptions and filters by active provider', async () => {
    const services = setup()
    services.getAssignableProviders.mockResolvedValue({
      items: [
        { name: 'Email', value: 'Email' },
        { name: 'SMS', value: 'Sms' },
      ],
    })
    services.getAssignableNotifiers.mockResolvedValue({
      items: [
        createGroup('Task', 'Task', [
          createNotification('Task.Assigned', 'Task assigned'),
          createNotification('Task.EmailOnly', 'Email only', ['Email']),
        ]),
      ],
    })
    services.getAllList.mockResolvedValue({
      items: [{ name: 'Task.Assigned' }, { name: 'Task.EmailOnly', provider: 'Email' }],
    })
    const subscriptions = useMySubscriptions()

    await subscriptions.refresh()

    expect(subscriptions.activeProvider.value).toBe('Email')
    expect(subscriptions.isSubscribed('Task.Assigned', 'Email')).toBe(true)
    expect(subscriptions.isSubscribed('Task.Assigned', 'Sms')).toBe(true)
    expect(subscriptions.isSubscribed('Task.EmailOnly', 'Email')).toBe(true)
    expect(subscriptions.isSubscribed('Task.EmailOnly', 'Sms')).toBe(false)
    expect(
      subscriptions.visibleGroups.value[0]?.notifications.map((notification) => notification.name),
    ).toEqual(['Task.Assigned', 'Task.EmailOnly'])

    subscriptions.activeProvider.value = 'Sms'

    expect(
      subscriptions.visibleGroups.value[0]?.notifications.map((notification) => notification.name),
    ).toEqual(['Task.Assigned'])
  })

  it('subscribes individual providers and upgrades to all providers when complete', async () => {
    const services = setup()
    services.getAssignableProviders.mockResolvedValue({
      items: [
        { name: 'Email', value: 'Email' },
        { name: 'SMS', value: 'Sms' },
      ],
    })
    services.getAssignableNotifiers.mockResolvedValue({
      items: [createGroup('Task', 'Task', [createNotification('Task.Assigned', 'Task assigned')])],
    })
    services.getAllList.mockResolvedValueOnce({ items: [] })
    const subscriptions = useMySubscriptions()
    await subscriptions.refresh()
    const notification = subscriptions.groups.value[0]?.notifications[0]
    if (!notification) {
      throw new Error('Expected an assignable notification')
    }

    services.getAllList.mockResolvedValueOnce({
      items: [{ name: notification.name, provider: 'Email' }],
    })
    await subscriptions.toggle(notification, 'Email', true)
    expect(services.subscribe).toHaveBeenLastCalledWith({
      name: notification.name,
      provider: 'Email',
    })

    services.getAllList.mockResolvedValueOnce({
      items: [{ name: notification.name }],
    })
    await subscriptions.toggle(notification, 'Sms', true)
    expect(services.subscribe).toHaveBeenLastCalledWith({ name: notification.name })
    expect(subscriptions.isSubscribed(notification.name, 'Email')).toBe(true)
    expect(subscriptions.isSubscribed(notification.name, 'Sms')).toBe(true)

    services.getAllList.mockResolvedValueOnce({
      items: [{ name: notification.name, provider: 'Sms' }],
    })
    await subscriptions.toggle(notification, 'Email', false)
    expect(services.unSubscribe).toHaveBeenLastCalledWith({
      name: notification.name,
      provider: 'Email',
    })
    expect(subscriptions.isSubscribed(notification.name, 'Email')).toBe(false)
    expect(subscriptions.isSubscribed(notification.name, 'Sms')).toBe(true)
  })

  it('subscribes and unsubscribes without a provider when none are available', async () => {
    const services = setup()
    services.getAssignableProviders.mockResolvedValue({ items: [] })
    services.getAssignableNotifiers.mockResolvedValue({
      items: [createGroup('Task', 'Task', [createNotification('Task.Assigned', 'Task assigned')])],
    })
    services.getAllList.mockResolvedValueOnce({ items: [] })
    const subscriptions = useMySubscriptions()
    await subscriptions.refresh()
    const notification = subscriptions.groups.value[0]?.notifications[0]
    if (!notification) {
      throw new Error('Expected an assignable notification')
    }
    expect(subscriptions.activeProvider.value).toBe('')

    services.getAllList.mockResolvedValueOnce({ items: [{ name: notification.name }] })
    await subscriptions.toggle(notification, '', true)
    expect(services.subscribe).toHaveBeenLastCalledWith({ name: notification.name })
    expect(subscriptions.isSubscribed(notification.name, '')).toBe(true)

    services.getAllList.mockResolvedValueOnce({ items: [] })
    await subscriptions.toggle(notification, '', false)
    expect(services.unSubscribe).toHaveBeenLastCalledWith({ name: notification.name })
    expect(subscriptions.isSubscribed(notification.name, '')).toBe(false)
  })

  it('tracks pending toggles and ignores duplicate in-flight requests', async () => {
    const services = setup()
    services.getAssignableProviders.mockResolvedValue({
      items: [{ name: 'Email', value: 'Email' }],
    })
    services.getAssignableNotifiers.mockResolvedValue({
      items: [createGroup('Task', 'Task', [createNotification('Task.Assigned', 'Task assigned')])],
    })
    services.getAllList.mockResolvedValueOnce({ items: [] })
    const subscriptions = useMySubscriptions()
    await subscriptions.refresh()
    const notification = subscriptions.groups.value[0]?.notifications[0]
    if (!notification) {
      throw new Error('Expected an assignable notification')
    }
    const deferred = createDeferred<void>()
    services.subscribe.mockReturnValueOnce(deferred.promise)
    services.getAllList.mockResolvedValueOnce({
      items: [{ name: notification.name }],
    })

    const first = subscriptions.toggle(notification, 'Email', true)
    expect(subscriptions.isPending(notification.name, 'Email')).toBe(true)
    await subscriptions.toggle(notification, 'Email', true)
    expect(services.subscribe).toHaveBeenCalledTimes(1)

    deferred.resolve()
    await first

    expect(subscriptions.isPending(notification.name, 'Email')).toBe(false)
    expect(subscriptions.isSubscribed(notification.name, 'Email')).toBe(true)
  })
})
