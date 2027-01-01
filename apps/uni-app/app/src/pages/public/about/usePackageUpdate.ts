import { computed, ref } from 'vue'
import type { Ref } from 'vue'
import { useToast } from '@wot-ui/ui'
import { ABP_ENVIRONMENT, container, withBaseUrl } from '@abp/core'
import { useI18n } from '@abp/i18n'
import { ABP_PACKAGE, ABP_PLATFORM_REMOTE_SERVICE_NAME, AbpPackageLevel } from '@abp/platform'
import type { AbpPackageBlobDto, AbpPackageDto } from '@abp/platform'
// #ifdef APP
import { useAppPackage } from './useAppPackage'
// #endif
// #ifdef H5
import { useWebPackage } from './useWebPackage'
// #endif

export type AbpPackageUpdateKind = 'apk' | 'wgt'

export interface AbpPackageUpdateTarget {
  blob: AbpPackageBlobDto
  kind: AbpPackageUpdateKind
  url: string
}

type ResolveUpdateResult =
  | {
      ok: true
      packageInfo: AbpPackageDto
      target: AbpPackageUpdateTarget
      url: string
    }
  | { ok: false; reason: 'fetch' | 'unavailable' }

const UPDATE_KIND_BY_LEVEL: Partial<Record<AbpPackageLevel, AbpPackageUpdateKind>> = {
  [AbpPackageLevel.Full]: 'apk',
  [AbpPackageLevel.Resource]: 'wgt',
}

/** 提取 URL 路径中的文件后缀，忽略 query、hash 与大小写。 */
export function getPackageUrlExtension(url: string): string | null {
  const path = url.split(/[?#]/, 1)[0] ?? ''
  const segment = path.replace(/\/+$/, '').split('/').pop() ?? ''
  const dotIndex = segment.lastIndexOf('.')
  if (dotIndex <= 0 || dotIndex === segment.length - 1) {
    return null
  }
  return segment.slice(dotIndex + 1).toLowerCase()
}

/**
 * 后端 PackageBlobDto 不含 Level，包类型位于 PackageDto.Level。
 * 因此使用包的 Level 决定目标类型，并要求 Blob URL 后缀与之交叉匹配。
 */
export function resolvePackageUpdateTarget(pkg: AbpPackageDto): AbpPackageUpdateTarget | null {
  const kind = UPDATE_KIND_BY_LEVEL[pkg.level]
  if (!kind) {
    return null
  }
  const blob = pkg.blobs?.find((item) => {
    return typeof item.url === 'string' && getPackageUrlExtension(item.url) === kind
  })
  if (!blob?.url) {
    return null
  }
  return { blob, kind, url: blob.url }
}

export function resolvePackageUpdateUrl(baseUrl: string, url: string): string {
  return withBaseUrl(baseUrl, url)
}

export function buildPackageFileName(
  name: string,
  version: string,
  kind: AbpPackageUpdateKind,
): string {
  const base = `${name}-${version}`.replace(/[\s\\/:*?"<>|]+/g, '-').replace(/^-+|-+$/g, '')
  return `${base || 'update'}.${kind}`
}

export function usePackageUpdate(latestPackage: Ref<AbpPackageDto | null>) {
  const { t } = useI18n()
  const toast = useToast()
  const packages = container.resolve(ABP_PACKAGE)
  const environment = container.resolve(ABP_ENVIRONMENT)
  // #ifdef APP
  const appPackage = useAppPackage()
  // #endif
  // #ifdef H5
  const webPackage = useWebPackage()
  // #endif

  const updating = ref(false)
  const updateProgress = ref(0)
  const installing = ref(false)
  const updateDownloadingText = computed(() =>
    installing.value ? t('about.updateInstalling') : t('about.updateDownloading'),
  )

  function showResolveUpdateError(reason: 'fetch' | 'unavailable'): void {
    toast.error({
      msg: t(reason === 'fetch' ? 'about.updateFetchFailed' : 'about.updateUnavailable'),
    })
  }

  async function resolveUpdate(latest: AbpPackageDto): Promise<ResolveUpdateResult> {
    if (!latest.id) {
      return { ok: false, reason: 'unavailable' }
    }
    let packageInfo: AbpPackageDto | null
    try {
      packageInfo = await packages.get(latest.id)
    } catch {
      return { ok: false, reason: 'fetch' }
    }
    if (!packageInfo) {
      return { ok: false, reason: 'unavailable' }
    }
    const target = resolvePackageUpdateTarget(packageInfo)
    if (!target) {
      return { ok: false, reason: 'unavailable' }
    }
    return {
      ok: true,
      packageInfo,
      target,
      url: resolvePackageUpdateUrl(
        environment.getApiUrl(ABP_PLATFORM_REMOTE_SERVICE_NAME),
        target.url,
      ),
    }
  }

  // #ifdef APP
  async function upgradeAppPackage(latest: AbpPackageDto): Promise<void> {
    updating.value = true
    updateProgress.value = 0
    installing.value = false
    let stage: 'download' | 'install' = 'download'
    try {
      const resolved = await resolveUpdate(latest)
      if (!resolved.ok) {
        showResolveUpdateError(resolved.reason)
        return
      }
      const fileName = buildPackageFileName(
        resolved.packageInfo.name || latest.name,
        resolved.packageInfo.version || latest.version,
        resolved.target.kind,
      )
      const filePath = await appPackage.download(resolved.url, fileName, (progress) => {
        updateProgress.value = progress
      })
      updateProgress.value = 100
      installing.value = true
      stage = 'install'
      await appPackage.install(filePath, resolved.target.kind, resolved.packageInfo.forceUpdate)
    } catch {
      toast.error({
        msg: t(stage === 'download' ? 'about.updateDownloadFailed' : 'about.updateInstallFailed'),
      })
    } finally {
      updating.value = false
      installing.value = false
      updateProgress.value = 0
    }
  }
  // #endif

  // #ifndef APP
  async function upgradeNonAppPackage(latest: AbpPackageDto): Promise<void> {
    // #ifndef H5
    toast.error({ msg: t('about.updateUnsupported') })
    // #endif
    // #ifdef H5
    updating.value = true
    updateProgress.value = 0
    try {
      const resolved = await resolveUpdate(latest)
      if (!resolved.ok) {
        showResolveUpdateError(resolved.reason)
        return
      }
      const fileName = buildPackageFileName(
        resolved.packageInfo.name || latest.name,
        resolved.packageInfo.version || latest.version,
        resolved.target.kind,
      )
      const tempFilePath = await webPackage.download(resolved.url, (progress) => {
        updateProgress.value = progress
      })
      webPackage.save(tempFilePath, fileName)
      toast.success({ msg: t('about.updateDownloadComplete') })
    } catch {
      toast.error({ msg: t('about.updateDownloadFailed') })
    } finally {
      updating.value = false
      updateProgress.value = 0
    }
    // #endif
  }
  // #endif

  function handleUpdateUpgrade(): void {
    const latest = latestPackage.value
    if (!latest || updating.value) {
      return
    }
    if (!latest.id) {
      toast.error({ msg: t('about.updateUnavailable') })
      return
    }
    // #ifdef APP
    void upgradeAppPackage(latest)
    // #endif
    // #ifndef APP
    void upgradeNonAppPackage(latest)
    // #endif
  }

  return {
    updating,
    updateProgress,
    updateDownloadingText,
    handleUpdateUpgrade,
  }
}
