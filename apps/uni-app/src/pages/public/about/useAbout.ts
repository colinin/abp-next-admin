import { computed, ref } from 'vue'
import { onShow } from '@dcloudio/uni-app'
import { useToast } from '@wot-ui/ui'
import { container } from '@abp/core'
import { useI18n } from '@abp/i18n'
import { ABP_PACKAGE } from '@abp/platform'
import type { AbpPackageDto, AbpPackageGetLatestInput } from '@abp/platform'
import { usePackageUpdate } from './usePackageUpdate'

function getCurrentPackage(): Promise<AbpPackageGetLatestInput> {
  return new Promise((resolve, reject) => {
    // #ifdef APP
    const appId = plus.runtime.appid
    if (!appId) {
      reject(new Error('Missing app id'))
      return
    }
    plus.runtime.getProperty(appId, (widgetInfo) => {
      if (!widgetInfo.appid || !widgetInfo.version) {
        reject(new Error('Missing widget info'))
        return
      }
      resolve({ name: widgetInfo.appid, version: widgetInfo.version })
    })
    // #endif
    // #ifndef APP
    const appInfo = uni.getAppBaseInfo()
    if (!appInfo.appId || !appInfo.appVersion) {
      reject(new Error('Missing app info'))
      return
    }
    resolve({ name: appInfo.appId, version: appInfo.appVersion })
    // #endif
  })
}

export function useAbout() {
  const { t } = useI18n()
  const toast = useToast()
  const packages = container.resolve(ABP_PACKAGE)
  const appVersion = ref('')
  const checkingUpdate = ref(false)
  const updateVisible = ref(false)
  const latestPackage = ref<AbpPackageDto | null>(null)
  const { updating, updateProgress, updateDownloadingText, handleUpdateUpgrade } =
    usePackageUpdate(latestPackage)
  const updateForceUpdate = computed(() => latestPackage.value?.forceUpdate ?? false)

  function handleUpdateCancel(): void {
    if (updateForceUpdate.value || updating.value) {
      return
    }
    updateVisible.value = false
  }

  async function checkUpdate(): Promise<void> {
    if (checkingUpdate.value) {
      return
    }
    checkingUpdate.value = true
    try {
      const appInfo = await getCurrentPackage()
      const latest = await packages.getLatest(appInfo)
      if (!latest) {
        toast.success({ msg: t('about.upToDate') })
        return
      }
      latestPackage.value = latest
      updateVisible.value = true
    } catch {
      toast.error({ msg: t('about.checkUpdateFailed') })
    } finally {
      checkingUpdate.value = false
    }
  }

  onShow(() => {
    const app = uni.getAppBaseInfo()
    appVersion.value = app.appWgtVersion ?? app.appVersion
  })

  return {
    appVersion,
    checkingUpdate,
    updateVisible,
    latestPackage,
    updateForceUpdate,
    updating,
    updateProgress,
    updateDownloadingText,
    checkUpdate,
    handleUpdateUpgrade,
    handleUpdateCancel,
  }
}
