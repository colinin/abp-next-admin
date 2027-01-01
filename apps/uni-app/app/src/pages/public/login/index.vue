<script setup lang="ts">
import { AbpLogin } from '@abp/account'
import { useI18n } from '@abp/i18n'

const { t } = useI18n()
</script>

<template>
  <view class="login-page">
    <wd-navbar
      :title="t('account.login.title')"
      :left-arrow="false"
      :z-index="10"
      safe-area-inset-top
    />
    <view class="login-page__content">
      <AbpLogin />
    </view>
  </view>
</template>

<style lang="scss" scoped>
.login-page {
  &__content {
    padding-top: 24rpx;
  }
}
</style>
