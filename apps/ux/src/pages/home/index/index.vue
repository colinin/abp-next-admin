<script setup lang="ts">
import { usePagePath } from '@/hooks/usePagePath'
import { useNativeTheme } from '@/hooks/useTheme'

definePage({ type: 'home' })

const pagePath = usePagePath()
useNativeTheme()
</script>

<template>
  <view>{{ pagePath }}</view>
</template>
