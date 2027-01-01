import { container } from '@abp/core'
import type { PagedResultDto } from '@abp/core'
import { ref } from 'vue'
import type { Ref } from 'vue'
import {
  AbpNotificationReadState,
  type AbpUserNotificationDto,
  type AbpUserNotificationGetByPagedDto,
} from '../models'
import type { AbpResolvedUserNotification } from './use-notification-serializer'
import { useNotificationSerializer } from './use-notification-serializer'
import { ABP_MY_NOTIFICATION } from '../tokens'

export type AbpMyNotificationReadStateFilter = 'all' | AbpNotificationReadState
export type AbpMyNotificationSorting = 'none' | 'creationTime asc' | 'creationTime desc'

export const DEFAULT_MY_NOTIFICATION_PAGE_SIZE = 10
export const DEFAULT_MY_NOTIFICATION_READ_STATE = AbpNotificationReadState.UnRead
export const DEFAULT_MY_NOTIFICATION_SORTING: AbpMyNotificationSorting = 'none'

export interface UseMyNotificationsReturn {
  readonly notifications: Ref<AbpResolvedUserNotification[]>
  readonly loading: Ref<boolean>
  readonly error: Ref<unknown>
  readonly currentPage: Ref<number>
  readonly pageSize: Ref<number>
  readonly total: Ref<number>
  readonly readState: Ref<AbpMyNotificationReadStateFilter>
  readonly sorting: Ref<AbpMyNotificationSorting>
  refresh(): Promise<void>
  changePage(page: number): Promise<void>
  setReadState(value: string | number): Promise<void>
  setSorting(value: string | number): Promise<void>
  markAsRead(notification: Pick<AbpResolvedUserNotification, 'id' | 'state'>): Promise<void>
}

function isReadStateFilter(value: string | number): value is AbpMyNotificationReadStateFilter {
  return (
    value === 'all' ||
    value === AbpNotificationReadState.Read ||
    value === AbpNotificationReadState.UnRead
  )
}

function isSorting(value: string | number): value is AbpMyNotificationSorting {
  return value === 'none' || value === 'creationTime asc' || value === 'creationTime desc'
}

/**
 * 当前用户通知列表组合式函数。
 * 默认读取未读通知、不传 sorting、每页 10 条；分页、筛选和排序请求统一在这里维护，
 * 页面只负责渲染返回值与绑定事件。
 */
export function useMyNotifications(): UseMyNotificationsReturn {
  const service = container.resolve(ABP_MY_NOTIFICATION)
  const { deserialize } = useNotificationSerializer()
  const notifications = ref<AbpResolvedUserNotification[]>([])
  const loading = ref(false)
  const error = ref<unknown>()
  const currentPage = ref(1)
  const pageSize = ref(DEFAULT_MY_NOTIFICATION_PAGE_SIZE)
  const total = ref(0)
  const readState = ref<AbpMyNotificationReadStateFilter>(DEFAULT_MY_NOTIFICATION_READ_STATE)
  const sorting = ref<AbpMyNotificationSorting>(DEFAULT_MY_NOTIFICATION_SORTING)
  const markingIds = new Set<string>()
  let requestSequence = 0

  function buildInput(): AbpUserNotificationGetByPagedDto {
    return {
      skipCount: (currentPage.value - 1) * pageSize.value,
      maxResultCount: pageSize.value,
      ...(readState.value === 'all' ? {} : { readState: readState.value }),
      ...(sorting.value === 'none' ? {} : { sorting: sorting.value }),
    }
  }

  async function load(): Promise<void> {
    const requestId = ++requestSequence
    loading.value = true
    error.value = undefined
    try {
      const result: PagedResultDto<AbpUserNotificationDto> = await service.getList(buildInput())
      if (requestId !== requestSequence) {
        return
      }
      notifications.value = result.items.map(deserialize)
      total.value = result.totalCount
    } catch (cause) {
      if (requestId !== requestSequence) {
        return
      }
      error.value = cause
      throw cause
    } finally {
      if (requestId === requestSequence) {
        loading.value = false
      }
    }
  }

  async function refresh(): Promise<void> {
    await load()
  }

  async function changePage(page: number): Promise<void> {
    if (!Number.isFinite(page)) {
      return
    }
    const totalPages = Math.max(1, Math.ceil(total.value / pageSize.value))
    const nextPage = Math.min(Math.max(1, Math.floor(page)), totalPages)
    if (nextPage === currentPage.value) {
      return
    }
    currentPage.value = nextPage
    await load()
  }

  async function setReadState(value: string | number): Promise<void> {
    if (!isReadStateFilter(value) || value === readState.value) {
      return
    }
    readState.value = value
    currentPage.value = 1
    await load()
  }

  async function setSorting(value: string | number): Promise<void> {
    if (!isSorting(value) || value === sorting.value) {
      return
    }
    sorting.value = value
    currentPage.value = 1
    await load()
  }

  async function markAsRead(
    notification: Pick<AbpResolvedUserNotification, 'id' | 'state'>,
  ): Promise<void> {
    if (notification.state === AbpNotificationReadState.Read || markingIds.has(notification.id)) {
      return
    }
    if (!notification.id.trim()) {
      throw new Error(`Invalid notification id: ${notification.id}`)
    }
    markingIds.add(notification.id)
    try {
      await service.markReadState({
        idList: [notification.id],
        state: AbpNotificationReadState.Read,
      })
      notifications.value = notifications.value.map((item) =>
        item.id === notification.id ? { ...item, state: AbpNotificationReadState.Read } : item,
      )
      await load()
    } finally {
      markingIds.delete(notification.id)
    }
  }

  return {
    notifications,
    loading,
    error,
    currentPage,
    pageSize,
    total,
    readState,
    sorting,
    refresh,
    changePage,
    setReadState,
    setSorting,
    markAsRead,
  }
}
