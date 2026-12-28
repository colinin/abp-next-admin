<script setup lang="ts">
import { computed, ref } from 'vue'
import { onShow } from '@dcloudio/uni-app'
import { useToast } from '@wot-ui/ui'
import { container } from '@abp/core'
import { useI18n } from '@abp/i18n'
import { ABP_PACKAGE } from '@abp/platform'
import type { AbpPackageDto, AbpPackageGetLatestInput } from '@abp/platform'
import AbpBrandIcon from '@/components/AbpBrandIcon/AbpBrandIcon.vue'
import AbpUpdatePrompt from '@/components/AbpUpdatePrompt/AbpUpdatePrompt.vue'
import { useNavbarBack } from '@/hooks/useNavbarBack'

const updateRocketImage = '/static/images/update/rocket.png'

const { t } = useI18n()
const toast = useToast()
const packages = container.resolve(ABP_PACKAGE)
const { canGoBack, goBack } = useNavbarBack()
const appVersion = ref('')
const checkingUpdate = ref(false)
const updateVisible = ref(false)
const latestPackage = ref<AbpPackageDto | null>(null)
const updateForceUpdate = computed(() => latestPackage.value?.forceUpdate ?? false)

function handleUpdateCancel(): void {
  if (updateForceUpdate.value) {
    return
  }
  updateVisible.value = false
}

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
</script>

<template>
  <view>
    <wd-navbar
      :title="t('about.title')"
      :left-arrow="canGoBack"
      safe-area-inset-top
      @click-left="goBack"
    />
    <wd-gap />
    <wd-card>
      <wd-row align="middle" justify="center">
        <abp-brand-icon :size="104" />
      </wd-row>
      <wd-gap />
      <wd-row align="middle" justify="center">
        <wd-text text="ABP" size="28px" bold color="var(--wot-text-main)" line-height="34px" />
      </wd-row>
      <wd-row align="middle" justify="center">
        <wd-text text="LINGYUN ABP · uni-app" size="13px" color="var(--wot-text-secondary)" />
      </wd-row>
    </wd-card>
    <wd-cell-group border>
      <wd-cell
        :title="t('about.checkUpdate')"
        :value="checkingUpdate ? t('about.checking') : ''"
        is-link
        @click="checkUpdate"
      />
      <wd-cell :title="t('about.version')" :value="appVersion || t('about.unknown')" />
      <wd-cell :title="t('about.framework')" value="ABP Framework" />
      <wd-cell :title="t('about.core')" value="@abp/core 0.1.0" />
      <wd-cell :title="t('about.platform')" value="uni-app" />
    </wd-cell-group>
    <wd-popup
      v-model="updateVisible"
      position="center"
      :z-index="100"
      :close-on-click-modal="!updateForceUpdate"
      custom-style="background: transparent; overflow: visible; max-height: none;"
    >
      <abp-update-prompt
        v-if="latestPackage"
        :rocket-image="updateRocketImage"
        :version="latestPackage.version"
        :title="t('about.updateTitle')"
        :notes="latestPackage.note"
        :force-update="updateForceUpdate"
        :upgrade-text="t('about.updateUpgrade')"
        :cancel-text="t('about.updateLater')"
        :downloading-text="t('about.updateDownloading')"
        @cancel="handleUpdateCancel"
      />
    </wd-popup>
    <wd-toast />
  </view>
</template>
