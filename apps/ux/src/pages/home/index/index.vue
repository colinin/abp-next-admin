<script setup lang="ts">
import { usePagePath } from '@/hooks/usePagePath'

definePage({ type: 'home' })

const pagePath = usePagePath()
</script>

<template>
  <view>{{ pagePath }}</view>
</template>
