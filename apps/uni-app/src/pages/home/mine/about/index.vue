<script setup lang="ts">
import { ref } from 'vue'
import { onShow } from '@dcloudio/uni-app'
import { useI18n } from '@abp/i18n'
import AbpBrandIcon from '@/components/AbpBrandIcon.vue'
import { useNavbarBack } from '@/hooks/useNavbarBack'

const { t } = useI18n()
const { canGoBack, goBack } = useNavbarBack()
const appVersion = ref('')

onShow(() => {
  const app = uni.getAppBaseInfo()
  appVersion.value = app.appWgtVersion ?? app.appVersion
})
</script>

<template>
  <view>
    <wd-navbar
      :title="t('mine.about')"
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
      <wd-cell :title="t('about.version')" :value="appVersion || t('about.unknown')" />
      <wd-cell :title="t('about.framework')" value="ABP Framework" />
      <wd-cell :title="t('about.core')" value="@abp/core 0.1.0" />
      <wd-cell :title="t('about.platform')" value="uni-app" />
    </wd-cell-group>
  </view>
</template>
