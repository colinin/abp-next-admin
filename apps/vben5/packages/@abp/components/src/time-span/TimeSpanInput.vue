<script lang="ts" setup>
import type { TimeSpanParts } from './time-span';

import { computed, nextTick, reactive, watch } from 'vue';

import { $t } from '@vben/locales';

import { ConfigProvider, Input, InputNumber } from 'ant-design-vue';

import {
  createEmptyTimeSpan,
  parseTimeSpan,
  serializeTimeSpan,
} from './time-span';

defineOptions({
  name: 'TimeSpanInput',
});

const props = withDefaults(
  defineProps<{
    disabled?: boolean;
    showYearMonth?: boolean;
  }>(),
  {
    showYearMonth: false,
  },
);

const InputGroup = Input.Group;

const modelValue = defineModel<string>({
  default: '00:00:00',
});

const fields = reactive<TimeSpanParts>(createEmptyTimeSpan());

let syncing = false;

watch(
  () => modelValue.value,
  async (value) => {
    syncing = true;
    Object.assign(fields, parseTimeSpan(value, props.showYearMonth));
    await nextTick();
    syncing = false;
  },
  { immediate: true },
);

watch(
  fields,
  () => {
    if (syncing) {
      return;
    }

    modelValue.value = serializeTimeSpan(fields, props.showYearMonth);
  },
  { deep: true },
);

watch(
  () => props.showYearMonth,
  async (showYearMonth) => {
    syncing = true;
    Object.assign(fields, parseTimeSpan(modelValue.value, showYearMonth));
    await nextTick();
    syncing = false;
  },
);

const fieldItems = computed(() => {
  const items = [
    { field: 'years', label: 'timeSpan.year', max: 9999 },
    { field: 'months', label: 'timeSpan.month', max: 11 },
    {
      field: 'days',
      label: 'timeSpan.day',
      max: props.showYearMonth ? 31 : 10_675_199,
    },
    { field: 'hours', label: 'timeSpan.hour', max: 23 },
    { field: 'minutes', label: 'timeSpan.minute', max: 59 },
    { field: 'seconds', label: 'timeSpan.second', max: 59 },
  ] as const;

  return props.showYearMonth ? items : items.slice(2);
});
</script>

<template>
  <ConfigProvider
    :theme="{
      components: {
        InputNumber: {
          borderRadius: 0,
        },
      },
    }"
  >
    <InputGroup compact class="time-span-group flex w-full">
      <InputNumber
        v-for="item in fieldItems"
        :key="item.field"
        v-model:value="fields[item.field]"
        :addon-after="$t(item.label)"
        :disabled="props.disabled"
        :max="item.max"
        :min="0"
        :precision="0"
        class="time-span-field"
      />
    </InputGroup>
  </ConfigProvider>
</template>

<style scoped>
.time-span-group {
  display: flex;
  width: 100%;
  border-radius: var(--radius);
}

.time-span-group :deep(.ant-input-number-group-wrapper) {
  flex: 1 1 0;
  min-width: 0;
}

.time-span-group :deep(.ant-input-number-group-wrapper:first-child) {
  border-radius: var(--radius) 0 0 var(--radius) !important;

  .ant-input-number {
    border-radius: var(--radius) 0 0 var(--radius) !important;
  }
}

.time-span-group :deep(.ant-input-number-group-wrapper:last-child) {
  border-radius: 0 var(--radius) var(--radius) 0 !important;
}
</style>
