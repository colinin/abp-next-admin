<script setup lang="ts">
import { ref } from 'vue'
import { useTheme } from '@abp/theme'
import { useNotificationListener } from '@/hooks/useNotificationListener'

const scrollTop = ref(0)
const { theme, themeVars } = useTheme()
const { dialogSelector } = useNotificationListener()

const pageStyle =
  'min-height: calc(100vh - var(--window-top, 0px) - var(--window-bottom, 0px)); background-color: var(--wot-filled-bottom); color: var(--wot-text-main);'

onPageScroll((event) => {
  scrollTop.value = event.scrollTop
})
</script>

<template>
  <wd-config-provider :theme="theme" :theme-vars="themeVars" :custom-style="pageStyle">
    <KuRootView />
    <wd-dialog :selector="dialogSelector" />
    <wd-backtop :scroll-top="scrollTop" text="TOP" />
  </wd-config-provider>
</template>
