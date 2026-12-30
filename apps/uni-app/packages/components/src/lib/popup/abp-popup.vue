<script setup lang="ts">
import { computed, useAttrs } from 'vue'
import type { Component } from 'vue'

/** 弹层视图：负责 wd-popup 或受控弹层组件的渲染。 */
const props = defineProps<{
  opened: boolean
  data?: unknown
  content?: Component
  contentProps?: Record<string, any>
  popupProps?: Record<string, any>
  asShell?: boolean
}>()

const emit = defineEmits<{
  'update:opened': [value: boolean]
}>()

const attrs = useAttrs()
const componentProps = computed(() => ({
  ...props.contentProps,
  ...(props.data === undefined ? {} : { data: props.data }),
}))
const shellProps = computed(() => ({
  ...componentProps.value,
  ...attrs,
}))
const popupProps = computed(() => ({
  ...props.popupProps,
  ...attrs,
}))
</script>

<template>
  <template v-if="props.asShell && props.content">
    <component
      :is="props.content"
      v-bind="shellProps"
      :model-value="props.opened"
      @update:model-value="emit('update:opened', $event)"
    >
      <slot :data="props.data" />
    </component>
  </template>
  <wd-popup
    v-else
    v-bind="popupProps"
    :model-value="props.opened"
    @update:model-value="emit('update:opened', $event)"
  >
    <component v-if="props.content" :is="props.content" v-bind="componentProps">
      <slot :data="props.data" />
    </component>
    <slot v-else :data="props.data" />
  </wd-popup>
</template>
