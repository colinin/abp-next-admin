import { describe, expect, it, vi } from 'vitest'
import {
  AbpNotificationContentType,
  AbpNotificationLifetime,
  AbpNotificationReadState,
  AbpNotificationSeverity,
  AbpNotificationType,
  useNotificationSerializer,
  type AbpNotificationLocalizer,
  type AbpUserNotificationDto,
} from '../../public-api'

function createNotification(extraProperties: Record<string, unknown>): AbpUserNotificationDto {
  return {
    id: 'notification-1',
    name: 'Task.Assigned',
    creationTime: '2026-01-02T03:04:05Z',
    type: AbpNotificationType.User,
    lifetime: AbpNotificationLifetime.Persistent,
    severity: AbpNotificationSeverity.Info,
    state: AbpNotificationReadState.UnRead,
    contentType: AbpNotificationContentType.Text,
    data: { extraProperties },
  }
}

describe('useNotificationSerializer', () => {
  it('deserializes plain notification text without resolving localization', () => {
    const localize = vi.fn<AbpNotificationLocalizer['localizeWithFallbackSync']>()
    const { deserialize } = useNotificationSerializer({
      localizeWithFallbackSync: localize,
    })
    const notification = createNotification({
      title: 'Task assigned',
      message: 'A task needs your attention.',
      description: 'Due tomorrow',
    })

    const resolved = deserialize(notification)

    expect(resolved).toMatchObject({
      id: 'notification-1',
      name: 'Task.Assigned',
      title: 'Task assigned',
      message: 'A task needs your attention.',
      description: 'Due tomorrow',
      state: AbpNotificationReadState.UnRead,
    })
    expect(resolved.data).toEqual(notification.data.extraProperties)
    expect(localize).not.toHaveBeenCalled()
  })

  it('localizes title, message and description with named and positional values', () => {
    const localize = vi.fn<AbpNotificationLocalizer['localizeWithFallbackSync']>(
      (resourceNames, keys, defaultValue) => {
        const resourceName = resourceNames[0]
        const key = keys[0]
        if (resourceName === 'App' && key === 'Title') {
          return 'Welcome, {userName}'
        }
        if (resourceName === 'App' && key === 'Message') {
          return 'Review {0} and {1}'
        }
        if (resourceName === 'App' && key === 'Description') {
          return 'Sent by {author}'
        }
        return defaultValue
      },
    )
    const { deserialize } = useNotificationSerializer({
      localizeWithFallbackSync: localize,
    })
    const notification = createNotification({
      L: true,
      title: {
        resourceName: 'App',
        name: 'Title',
        values: { userName: 'Alice' },
      },
      message: {
        ResourceName: 'App',
        Name: 'Message',
        Values: ['design', 'code'],
      },
      description: {
        ResourceName: 'App',
        Name: 'Description',
        Values: { author: 'Bob' },
      },
    })

    const resolved = deserialize(notification)

    expect(resolved.title).toBe('Welcome, Alice')
    expect(resolved.message).toBe('Review design and code')
    expect(resolved.description).toBe('Sent by Bob')
    expect(localize.mock.calls).toEqual([
      [['App'], ['Title'], 'Title'],
      [['App'], ['Message'], 'Message'],
      [['App'], ['Description'], 'Description'],
    ])
  })

  it('supports string localization flags and missing extra properties', () => {
    const localize = vi.fn<AbpNotificationLocalizer['localizeWithFallbackSync']>(
      (_resourceNames, keys, defaultValue) => {
        if (keys[0] === 'Title') {
          return 'Localized title'
        }
        return defaultValue
      },
    )
    const { deserialize } = useNotificationSerializer({
      localizeWithFallbackSync: localize,
    })

    const localized = deserialize(
      createNotification({
        L: 'true',
        title: { name: 'Title' },
      }),
    )
    const empty = deserialize(
      createNotification({
        title: undefined,
      }),
    )

    expect(localized.title).toBe('Localized title')
    expect(localized.message).toBe('')
    expect(localized.description).toBeUndefined()
    expect(empty).toMatchObject({ title: '', message: '' })
    expect(empty.description).toBeUndefined()
  })
})
