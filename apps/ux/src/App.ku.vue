<script setup lang="ts">
import { ref } from 'vue'
import AbpGlobalStatus from '@/components/AbpGlobalStatus.vue'

// @uni-ku/root 会把当前页面渲染进 KuRootView；外层节点因此能跨页面常驻。
const mountNote = ref('App.ku.vue · 全局挂载生效')

defineExpose({
  mountNote,
})
</script>

<template>
  <view>
    <AbpGlobalStatus :text="mountNote" />
    <KuRootView />
  </view>
</template>
