<script setup lang="ts">
import { usePagePath } from '@/hooks/usePagePath'

const pagePath = usePagePath()
</script>

<template>
  <view>{{ pagePath }}</view>
</template>
