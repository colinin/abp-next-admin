<script lang="ts" setup>
import type { PropertyInfo } from '@abp/ui';

import { PropertyTable } from '@abp/ui';

const props = defineProps<{
  disabled?: boolean;
}>();

const modelValue = defineModel<Record<string, string>>({
  default: () => ({}),
});

function onChange(property: PropertyInfo) {
  modelValue.value = {
    ...modelValue.value,
    [property.key]: property.value,
  };
}

function onDelete(property: PropertyInfo) {
  const next = { ...modelValue.value };
  delete next[property.key];
  modelValue.value = next;
}
</script>

<template>
  <PropertyTable
    :data="modelValue"
    :disabled="props.disabled"
    @change="onChange"
    @delete="onDelete"
  />
</template>
