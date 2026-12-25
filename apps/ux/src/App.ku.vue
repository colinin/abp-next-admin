<script setup lang="ts">
import { onShow } from '@dcloudio/uni-app'
import { useI18n } from '@abp/i18n'
import { useTheme } from '@abp/theme'
import { onMounted, watch } from 'vue'

const { theme, themeVars } = useTheme()
const { t, currentLanguage$ } = useI18n()
const pageTitleKeys: Record<string, string> = {
  'pages/public/login/index': 'login.title',
  'pages/settings/index': 'settings.title',
  'pages/home/mine/profile/index': 'profile.title',
}

function syncNavigationBarTitle(): void {
  const pages = getCurrentPages()
  const route = (pages[pages.length - 1]?.route ?? '').replace(/^\//, '')
  const key = pageTitleKeys[route]
  uni.setNavigationBarTitle({
    title: key ? t(key) : 'ABP',
    fail: () => undefined,
  })
}

onMounted(syncNavigationBarTitle)
onShow(syncNavigationBarTitle)
watch(currentLanguage$, syncNavigationBarTitle)

const pageStyle =
  'min-height: calc(100vh - var(--window-top, 0px) - var(--window-bottom, 0px)); background-color: var(--wot-filled-bottom); color: var(--wot-text-main);'
</script>

<template>
  <wd-config-provider :theme="theme" :theme-vars="themeVars" :custom-style="pageStyle">
    <KuRootView />
  </wd-config-provider>
</template>
