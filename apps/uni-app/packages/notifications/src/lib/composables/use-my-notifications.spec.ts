/* oxlint-disable typescript/no-unsafe-type-assertion -- Narrow injection-token test doubles are intentional in this spec. */
import { container } from '@abp/core'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import {
  ABP_MY_NOTIFICATION,
  AbpNotificationContentType,
  AbpNotificationLifetime,
  AbpNotificationReadState,
  AbpNotificationSeverity,
  AbpNotificationType,
  useMyNotifications,
  type AbpMyNotificationService,
  type AbpPagedResultDto,
  type AbpUserNotificationDto,
  type AbpUserNotificationGetByPagedDto,
} from '../../public-api'

function createNotification(
  id: string,
  title: string,
  state = AbpNotificationReadState.UnRead,
): AbpUserNotificationDto {
  return {
    id,
    name: 'Task.Assigned',
    creationTime: '2026-01-02T03:04:05Z',
    type: AbpNotificationType.User,
    lifetime: AbpNotificationLifetime.Persistent,
    severity: AbpNotificationSeverity.Info,
    state,
    contentType: AbpNotificationContentType.Text,
    data: {
      extraProperties: {
        title,
        message: `Message for ${title}`,
      },
    },
  }
}

function createDeferred<T>() {
  let resolve!: (value: T) => void
  const promise = new Promise<T>((res) => {
    resolve = res
  })
  return { promise, resolve }
}

function setup() {
  const getList =
    vi.fn<
      (
        input?: AbpUserNotificationGetByPagedDto,
      ) => Promise<AbpPagedResultDto<AbpUserNotificationDto>>
    >()
  const markReadState = vi.fn<AbpMyNotificationService['markReadState']>()
  container.registerInstance(ABP_MY_NOTIFICATION, {
    getList,
    markReadState,
  } as unknown as AbpMyNotificationService)
  return { getList, markReadState }
}

describe('useMyNotifications', () => {
  beforeEach(() => {
    container.reset()
  })

  afterEach(() => {
    container.reset()
  })

  it('loads unread notifications without sorting by default', async () => {
    const { getList } = setup()
    const pending = createDeferred<AbpPagedResultDto<AbpUserNotificationDto>>()
    getList.mockReturnValueOnce(pending.promise)
    const notifications = useMyNotifications()

    expect(notifications.readState.value).toBe(AbpNotificationReadState.UnRead)
    expect(notifications.sorting.value).toBe('none')
    expect(notifications.currentPage.value).toBe(1)
    expect(notifications.pageSize.value).toBe(10)
    expect(notifications.total.value).toBe(0)
    expect(notifications.notifications.value).toEqual([])
    expect(notifications.loading.value).toBe(false)

    const refresh = notifications.refresh()
    expect(notifications.loading.value).toBe(true)
    pending.resolve({
      totalCount: 1,
      items: [createNotification('1', 'Task assigned')],
    })
    await refresh

    const input = getList.mock.calls[0]?.[0]
    expect(input).toEqual({
      readState: AbpNotificationReadState.UnRead,
      skipCount: 0,
      maxResultCount: 10,
    })
    expect(input).not.toHaveProperty('sorting')
    expect(notifications.notifications.value[0]).toMatchObject({
      id: '1',
      title: 'Task assigned',
      message: 'Message for Task assigned',
    })
    expect(notifications.total.value).toBe(1)
    expect(notifications.loading.value).toBe(false)
    expect(notifications.error.value).toBeUndefined()
  })

  it('resets to the first page when filtering or sorting and sends paging input', async () => {
    const { getList } = setup()
    getList.mockResolvedValue({ totalCount: 25, items: [] })
    const notifications = useMyNotifications()

    await notifications.setReadState('all')
    expect(getList.mock.calls.at(-1)?.[0]).toEqual({
      skipCount: 0,
      maxResultCount: 10,
    })

    await notifications.setSorting('creationTime desc')
    expect(getList.mock.calls.at(-1)?.[0]).toEqual({
      skipCount: 0,
      maxResultCount: 10,
      sorting: 'creationTime desc',
    })

    await notifications.changePage(3)
    expect(notifications.currentPage.value).toBe(3)
    expect(getList.mock.calls.at(-1)?.[0]).toEqual({
      skipCount: 20,
      maxResultCount: 10,
      sorting: 'creationTime desc',
    })

    await notifications.setReadState(AbpNotificationReadState.Read)
    expect(notifications.currentPage.value).toBe(1)
    expect(getList.mock.calls.at(-1)?.[0]).toEqual({
      readState: AbpNotificationReadState.Read,
      skipCount: 0,
      maxResultCount: 10,
      sorting: 'creationTime desc',
    })
  })

  it('ignores stale responses after a filter change', async () => {
    const { getList } = setup()
    const unreadPending = createDeferred<AbpPagedResultDto<AbpUserNotificationDto>>()
    const readPending = createDeferred<AbpPagedResultDto<AbpUserNotificationDto>>()
    getList.mockReturnValueOnce(unreadPending.promise).mockReturnValueOnce(readPending.promise)
    const notifications = useMyNotifications()

    const firstRequest = notifications.refresh()
    const secondRequest = notifications.setReadState(AbpNotificationReadState.Read)
    readPending.resolve({
      totalCount: 1,
      items: [createNotification('read', 'Read notification', AbpNotificationReadState.Read)],
    })
    await secondRequest
    unreadPending.resolve({
      totalCount: 9,
      items: [createNotification('unread', 'Unread notification')],
    })
    await firstRequest

    expect(notifications.readState.value).toBe(AbpNotificationReadState.Read)
    expect(notifications.notifications.value[0]?.title).toBe('Read notification')
    expect(notifications.total.value).toBe(1)
    expect(notifications.loading.value).toBe(false)
  })

  it('exposes request errors and stops loading', async () => {
    const { getList } = setup()
    const failure = new Error('network failed')
    getList.mockRejectedValueOnce(failure)
    const notifications = useMyNotifications()

    await expect(notifications.refresh()).rejects.toThrow('network failed')

    expect(notifications.error.value).toBe(failure)
    expect(notifications.loading.value).toBe(false)
  })

  it('marks an unread notification as read and refreshes the current view', async () => {
    const { getList, markReadState } = setup()
    const notificationId = '1234567890123456789'
    getList.mockResolvedValueOnce({
      totalCount: 1,
      items: [createNotification(notificationId, 'Task assigned')],
    })
    const notifications = useMyNotifications()
    await notifications.refresh()
    const notification = notifications.notifications.value[0]
    if (!notification) {
      throw new Error('Expected the unread notification to be loaded')
    }
    getList.mockResolvedValueOnce({ totalCount: 0, items: [] })

    await notifications.markAsRead(notification)

    expect(markReadState).toHaveBeenCalledWith({
      idList: [notificationId],
      state: AbpNotificationReadState.Read,
    })
    expect(getList).toHaveBeenCalledTimes(2)
    expect(notifications.notifications.value).toEqual([])
    expect(notifications.total.value).toBe(0)
  })

  it('does not mark an already read notification again', async () => {
    const { markReadState } = setup()
    const notifications = useMyNotifications()

    await notifications.markAsRead({
      id: '2',
      state: AbpNotificationReadState.Read,
    })

    expect(markReadState).not.toHaveBeenCalled()
  })
})
