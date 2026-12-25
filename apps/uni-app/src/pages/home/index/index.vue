<script setup lang="ts">
import { useI18n } from '@abp/i18n'
import { usePagePath } from '@/hooks/usePagePath'

definePage({ type: 'home' })

const pagePath = usePagePath()
const { t } = useI18n()
</script>

<template>
  <view>
    <wd-navbar :title="t('tabbar.home')" safe-area-inset-top />
    <view>{{ pagePath }}</view>
  </view>
</template>
