<script setup lang="ts">
import { useTheme } from '@/hooks/useTheme'

const { theme, themeVars } = useTheme()
const pageStyle =
  'min-height: calc(100vh - var(--window-top, 0px) - var(--window-bottom, 0px)); background-color: var(--wot-filled-bottom); color: var(--wot-text-main);'
</script>

<template>
  <wd-config-provider :theme="theme" :theme-vars="themeVars" :custom-style="pageStyle">
    <KuRootView />
  </wd-config-provider>
</template>
