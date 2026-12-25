<script setup lang="ts">
import { usePagePath } from '@/hooks/usePagePath'
import { useNativeTheme } from '@/hooks/useTheme'

const pagePath = usePagePath()
useNativeTheme()
</script>

<template>
  <view>{{ pagePath }}</view>
</template>
