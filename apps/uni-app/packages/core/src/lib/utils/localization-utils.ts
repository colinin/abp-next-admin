import type {
  AbpApplicationLocalizationConfiguration,
  AbpLocalizationResource,
} from '../models/configuration.models'

export type AbpLocalizer = (
  resourceName: string,
  key: string,
  defaultValue: string | null,
) => string | null

/** ABP 的文本方向判断，纯字符串规则，不依赖 DOM。 */
export function getLocaleDirection(locale: string): 'ltr' | 'rtl' {
  return /^(ar(-[A-Z]{2})?|ckb(-IR)?|fa(-AF)?|he|ks|lrc(-IQ)?|mzn|pa-Arab|ps(-PK)?|sd|ug|ur(-IN)?|uz-Arab|yi)$/.test(
    locale,
  )
    ? 'rtl'
    : 'ltr'
}

function collectResourceTexts(
  resourceName: string,
  localization: AbpApplicationLocalizationConfiguration,
  visiting: Set<string>,
): Record<string, string> | undefined {
  const remote = localization.resources?.[resourceName]
  if (!remote) {
    return localization.values?.[resourceName]
  }

  const texts: Record<string, string> = {}
  for (const baseName of remote.baseResources ?? []) {
    if (visiting.has(baseName)) {
      continue
    }
    visiting.add(baseName)
    const baseTexts = collectResourceTexts(baseName, localization, visiting)
    visiting.delete(baseName)
    if (baseTexts) {
      Object.assign(texts, baseTexts)
    }
  }
  return { ...texts, ...remote.texts }
}

/** 取某个资源合并 baseResources 后的完整文本，旧版 values 也可作为资源使用。 */
export function resolveLocalizationResource(
  localization: AbpApplicationLocalizationConfiguration | undefined,
  resourceName: string,
): Record<string, string> | undefined {
  if (!localization) {
    return undefined
  }
  return collectResourceTexts(resourceName, localization, new Set([resourceName]))
}

export function createLocalizer(
  localization: AbpApplicationLocalizationConfiguration | undefined,
): AbpLocalizer {
  return (resourceName, key, defaultValue) => {
    if (resourceName === '_') {
      return key
    }
    const text = resolveLocalizationResource(localization, resourceName)?.[key]
    return text || defaultValue
  }
}

export function createLocalizerWithFallback(
  localization: AbpApplicationLocalizationConfiguration | undefined,
): (resourceNames: readonly string[], keys: readonly string[], defaultValue: string) => string {
  const localize = createLocalizer(localization)
  return (resourceNames, keys, defaultValue) => {
    const resources = [...resourceNames, localization?.defaultResourceName ?? ''].filter(Boolean)
    for (const resourceName of resources) {
      for (const key of keys) {
        const text = localize(resourceName, key, null)
        if (text) {
          return text
        }
      }
    }
    return defaultValue
  }
}

/** 将新增的 UI 文本覆盖到资源集合中，返回新的不可变映射。 */
export function mergeLocalizationResource(
  current: Record<string, AbpLocalizationResource> | undefined,
  resourceName: string,
  texts: Record<string, string>,
): Record<string, AbpLocalizationResource> {
  const existing = current?.[resourceName]
  return {
    ...current,
    [resourceName]: {
      ...existing,
      texts: { ...existing?.texts, ...texts },
    },
  }
}
