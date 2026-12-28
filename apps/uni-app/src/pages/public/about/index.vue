<script setup lang="ts">
import { useI18n } from '@abp/i18n'
import AbpBrandIcon from '@/components/AbpBrandIcon/AbpBrandIcon.vue'
import AbpUpdatePrompt from '@/components/AbpUpdatePrompt/AbpUpdatePrompt.vue'
import { useNavbarBack } from '@/hooks/useNavbarBack'
import { useAbout } from './useAbout'

const updateRocketImage = '/static/images/update/rocket.png'

const { t } = useI18n()
const { canGoBack, goBack } = useNavbarBack()
const {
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
} = useAbout()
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
      :close-on-click-modal="!updateForceUpdate && !updating"
      custom-style="background: transparent; overflow: visible; max-height: none;"
    >
      <abp-update-prompt
        v-if="latestPackage"
        :rocket-image="updateRocketImage"
        :version="latestPackage.version"
        :title="t('about.updateTitle')"
        :notes="latestPackage.note"
        :force-update="updateForceUpdate"
        :downloading="updating"
        :progress="updateProgress"
        :upgrade-text="t('about.updateUpgrade')"
        :cancel-text="t('about.updateLater')"
        :downloading-text="updateDownloadingText"
        @upgrade="handleUpdateUpgrade"
        @cancel="handleUpdateCancel"
      />
    </wd-popup>
    <wd-toast :z-index="200" />
  </view>
</template>
