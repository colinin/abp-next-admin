<script setup lang="ts">
defineProps<{
  text: string
}>()
</script>

<template>
  <!-- 位于 KuRootView 之前的普通文档流中：跨页面常驻，但不会遮挡按钮或内容。 -->
  <view class="flex w-full items-center justify-center gap-2 bg-[#15352d] px-3 py-1.5 box-border">
    <view class="i-abp-icons-mark h-3.5 w-3.5 text-[#f4dc8a]" />
    <text class="text-[11px] font-semibold tracking-wide text-[#e8f3ed]">{{ text }}</text>
    <text class="rounded-full bg-white/10 px-1.5 py-0.5 text-[9px] text-[#b8d3c7]">GLOBAL UI</text>
  </view>
</template>
