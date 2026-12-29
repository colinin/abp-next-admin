import type { AbpLocalizationService } from '@abp/core'
import { ABP_LOCALIZATION, container } from '@abp/core'
import type { AbpUserNotificationDto } from '../models'

/** 序列化通知本地化字段所需的最小本地化服务接口。 */
export interface AbpNotificationLocalizer {
  localizeWithFallbackSync(
    resourceNames: readonly string[],
    keys: readonly string[],
    defaultValue: string,
  ): string
}

/** 将 vben5 通知序列化结果映射到 uni-app 的 DTO：标题、内容和说明已解析为可显示文本。 */
export interface AbpResolvedUserNotification extends Omit<AbpUserNotificationDto, 'data'> {
  data: Record<string, unknown>
  title: string
  message: string
  description?: string
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function isScalar(value: unknown): value is string | number | boolean {
  return typeof value === 'string' || typeof value === 'number' || typeof value === 'boolean'
}

function readText(value: unknown): string {
  return typeof value === 'string' ? value : ''
}

function readLocalizableText(
  record: Record<string, unknown>,
  lowerKey: string,
  upperKey: string,
): string {
  const value = record[lowerKey] ?? record[upperKey]
  return typeof value === 'string' ? value : ''
}

function formatLocalizedText(template: string, values: unknown): string {
  if (Array.isArray(values)) {
    return values.reduce<string>((formatted, value, index) => {
      if (!isScalar(value)) {
        return formatted
      }
      return formatted.replace(new RegExp(`\\{${index}\\}`, 'gi'), () => String(value))
    }, template)
  }
  if (!isRecord(values)) {
    return template
  }
  return Object.entries(values).reduce<string>((formatted, [key, value]) => {
    if (!key || !isScalar(value)) {
      return formatted
    }
    const escapedKey = key.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
    return formatted.replace(new RegExp(`\\{${escapedKey}\\}`, 'gi'), () => String(value))
  }, template)
}

function resolveLocalizableField(
  value: unknown,
  localizer: AbpNotificationLocalizer,
  fallback: string,
): string {
  if (!isRecord(value)) {
    return fallback
  }
  const name = readLocalizableText(value, 'name', 'Name')
  if (!name) {
    return fallback
  }
  const resourceName = readLocalizableText(value, 'resourceName', 'ResourceName')
  const template =
    localizer.localizeWithFallbackSync(resourceName ? [resourceName] : [], [name], name) || name
  return formatLocalizedText(template, value.values ?? value.Values)
}

function needsLocalization(value: unknown): boolean {
  return value === true || (typeof value === 'string' && value.toLowerCase() === 'true')
}

/**
 * 通知序列化组合式函数，行为对齐 vben5 的 useNotificationSerializer：
 * - 标题、内容、说明取自 data.extraProperties；
 * - L 为 true（或字符串 "true"）时解析 ABP LocalizableStringInfo，并替换 values 占位符；
 * - 返回的 data 为 extraProperties 本身，其他 DTO 字段保持不变。
 */
export function useNotificationSerializer(localizer?: AbpNotificationLocalizer) {
  let resolvedLocalizer = localizer

  function getLocalizer(): AbpNotificationLocalizer {
    if (!resolvedLocalizer) {
      const localization = container.resolve<AbpLocalizationService>(ABP_LOCALIZATION)
      resolvedLocalizer = {
        localizeWithFallbackSync: (resourceNames, keys, defaultValue) =>
          localization.localizeWithFallbackSync(resourceNames, keys, defaultValue),
      }
    }
    return resolvedLocalizer
  }

  function deserialize(notification: AbpUserNotificationDto): AbpResolvedUserNotification {
    const extraProperties = notification.data.extraProperties ?? {}
    const rawTitle = readText(extraProperties.title)
    const rawMessage = readText(extraProperties.message)
    const rawDescription = readText(extraProperties.description)
    let title = rawTitle
    let message = rawMessage
    let description: string | undefined = rawDescription || undefined

    if (needsLocalization(extraProperties.L)) {
      const notificationLocalizer = getLocalizer()
      title = resolveLocalizableField(extraProperties.title, notificationLocalizer, rawTitle)
      message = resolveLocalizableField(extraProperties.message, notificationLocalizer, rawMessage)
      description =
        resolveLocalizableField(
          extraProperties.description,
          notificationLocalizer,
          rawDescription,
        ) || undefined
    }

    return {
      ...notification,
      data: extraProperties,
      description,
      title,
      message,
    }
  }

  return { deserialize }
}
