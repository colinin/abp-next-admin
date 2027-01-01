<script setup lang="ts">
withDefaults(
  defineProps<{
    size?: number | string
  }>(),
  {
    size: 88,
  },
)
</script>

<template>
  <wd-img
    src="/static/brand/abp-icon.png"
    :width="size"
    :height="size"
    mode="aspectFit"
    :show-loading="false"
    :show-error="false"
  />
</template>
