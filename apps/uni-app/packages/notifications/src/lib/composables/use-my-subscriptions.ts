import type { AbpNameValue } from '@abp/core'
import { container } from '@abp/core'
import { computed, ref } from 'vue'
import type { ComputedRef, Ref } from 'vue'
import type {
  AbpNotificationDto,
  AbpNotificationGroupDto,
  AbpUserSubscreNotificationDto,
} from '../models'
import { ABP_MY_SUBSCRIPTION, ABP_NOTIFICATION } from '../tokens'

const ALL_PROVIDERS = '*'

export interface AbpNotificationSubscriptionItem {
  name: string
  displayName: string
  description?: string
  providers: string[]
}

export interface AbpNotificationSubscriptionGroup {
  name: string
  displayName: string
  notifications: AbpNotificationSubscriptionItem[]
}

export interface UseMySubscriptionsReturn {
  readonly providers: Ref<AbpNameValue[]>
  readonly groups: Ref<AbpNotificationSubscriptionGroup[]>
  readonly visibleGroups: ComputedRef<AbpNotificationSubscriptionGroup[]>
  readonly activeProvider: Ref<string>
  readonly loading: Ref<boolean>
  readonly error: Ref<unknown>
  refresh(): Promise<void>
  toggle(
    notification: AbpNotificationSubscriptionItem,
    providerName: string,
    checked: boolean,
  ): Promise<void>
  isSubscribed(notificationName: string, providerName: string): boolean
  isPending(notificationName: string, providerName: string): boolean
}

function pendingKey(notificationName: string, providerName: string): string {
  return `${notificationName}:${providerName}`
}

function supportsProvider(
  notification: AbpNotificationSubscriptionItem,
  providerName: string,
): boolean {
  if (!providerName) {
    return true
  }
  return (
    notification.providers.length === 0 ||
    notification.providers.some((provider) => provider.toLowerCase() === providerName.toLowerCase())
  )
}

function mapGroups(groups: AbpNotificationGroupDto[]): AbpNotificationSubscriptionGroup[] {
  return groups.map((group) => ({
    name: group.name,
    displayName: group.displayName || group.name,
    notifications: group.notifications.map((notification: AbpNotificationDto) => ({
      name: notification.name,
      displayName: notification.displayName || notification.name,
      description: notification.description,
      providers: notification.providers ?? [],
    })),
  }))
}

function mapSubscriptions(items: AbpUserSubscreNotificationDto[]): Record<string, string[]> {
  const subscriptions: Record<string, string[]> = {}
  for (const item of items) {
    const providerNames = subscriptions[item.name] ?? (subscriptions[item.name] = [])
    const providerName = item.provider || ALL_PROVIDERS
    if (!providerNames.includes(providerName)) {
      providerNames.push(providerName)
    }
  }
  return subscriptions
}

/**
 * 当前用户通知订阅管理组合式函数。
 * 参考 vben5 的 NoticeSettings：按提供者筛选通知定义，并在某个通知的全部提供者
 * 都选中时订阅该通知的所有提供者。
 */
export function useMySubscriptions(): UseMySubscriptionsReturn {
  const subscriptionService = container.resolve(ABP_MY_SUBSCRIPTION)
  const notificationService = container.resolve(ABP_NOTIFICATION)
  const providers = ref<AbpNameValue[]>([])
  const groups = ref<AbpNotificationSubscriptionGroup[]>([])
  const activeProvider = ref('')
  const loading = ref(false)
  const error = ref<unknown>()
  const pendingKeys = ref<string[]>([])
  let subscriptions: Record<string, string[]> = {}
  let loadSequence = 0

  const visibleGroups = computed<AbpNotificationSubscriptionGroup[]>(() => {
    if (!activeProvider.value) {
      return groups.value
    }
    return groups.value
      .map((group) => ({
        ...group,
        notifications: group.notifications.filter((notification) =>
          supportsProvider(notification, activeProvider.value),
        ),
      }))
      .filter((group) => group.notifications.length > 0)
  })

  function isSubscribed(notificationName: string, providerName: string): boolean {
    const providerNames = subscriptions[notificationName] ?? []
    return providerNames.includes(ALL_PROVIDERS) || providerNames.includes(providerName)
  }

  function isPending(notificationName: string, providerName: string): boolean {
    return pendingKeys.value.includes(pendingKey(notificationName, providerName))
  }

  async function refreshSubscriptions(): Promise<void> {
    const result = await subscriptionService.getAllList()
    subscriptions = mapSubscriptions(result.items)
  }

  async function refresh(): Promise<void> {
    const sequence = ++loadSequence
    loading.value = true
    error.value = undefined
    try {
      const [subscriptionResult, notifierResult, providerResult] = await Promise.all([
        subscriptionService.getAllList(),
        notificationService.getAssignableNotifiers(),
        notificationService.getAssignableProviders(),
      ])
      if (sequence !== loadSequence) {
        return
      }
      providers.value = providerResult.items
      groups.value = mapGroups(notifierResult.items)
      subscriptions = mapSubscriptions(subscriptionResult.items)
      if (
        providers.value.length > 0 &&
        !providers.value.some((provider) => provider.value === activeProvider.value)
      ) {
        activeProvider.value = providers.value[0]?.value ?? ''
      } else if (providers.value.length === 0) {
        activeProvider.value = ''
      }
    } catch (cause) {
      if (sequence !== loadSequence) {
        return
      }
      error.value = cause
      throw cause
    } finally {
      if (sequence === loadSequence) {
        loading.value = false
      }
    }
  }

  async function toggle(
    notification: AbpNotificationSubscriptionItem,
    providerName: string,
    checked: boolean,
  ): Promise<void> {
    const key = pendingKey(notification.name, providerName)
    if (pendingKeys.value.includes(key)) {
      return
    }
    pendingKeys.value = [...pendingKeys.value, key]
    try {
      if (providers.value.length === 0) {
        if (checked) {
          await subscriptionService.subscribe({ name: notification.name })
        } else {
          await subscriptionService.unSubscribe({ name: notification.name })
        }
      } else if (checked) {
        const availableProviders = providers.value
          .map((provider) => provider.value)
          .filter((value) => supportsProvider(notification, value))
        const currentProviders = availableProviders.filter((value) =>
          isSubscribed(notification.name, value),
        )
        const nextProviders = new Set([...currentProviders, providerName])
        if (nextProviders.size === availableProviders.length) {
          await subscriptionService.subscribe({ name: notification.name })
        } else {
          await subscriptionService.subscribe({
            name: notification.name,
            provider: providerName,
          })
        }
      } else {
        await subscriptionService.unSubscribe({
          name: notification.name,
          provider: providerName,
        })
      }
      await refreshSubscriptions()
    } finally {
      pendingKeys.value = pendingKeys.value.filter((item) => item !== key)
    }
  }

  return {
    providers,
    groups,
    visibleGroups,
    activeProvider,
    loading,
    error,
    refresh,
    toggle,
    isSubscribed,
    isPending,
  }
}
