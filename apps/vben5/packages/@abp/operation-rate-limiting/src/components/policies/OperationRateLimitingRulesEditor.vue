<script lang="ts" setup>
import type { OperationRateLimitingRuleFormValue } from '../../types/policies';

import { createIconifyIcon } from '@vben/icons';
import { $t } from '@vben/locales';

import { Button, Empty } from 'ant-design-vue';

import { createDefaultRule } from '../../types/policies';
import OperationRateLimitingRuleItem from './OperationRateLimitingRuleItem.vue';

const props = defineProps<{
  disabled?: boolean;
}>();

const modelValue = defineModel<OperationRateLimitingRuleFormValue[]>({
  default: () => [],
});

const PlusOutlined = createIconifyIcon('ant-design:plus-outlined');

let nextRuleIndex = modelValue.value.length + 1;

function addRule() {
  modelValue.value = [
    ...modelValue.value,
    createDefaultRule(nextRuleIndex++),
  ];
}

function updateRule(index: number, value: OperationRateLimitingRuleFormValue) {
  const rules = [...modelValue.value];
  rules[index] = value;
  modelValue.value = rules;
}

function removeRule(index: number) {
  modelValue.value = modelValue.value.filter(
    (_, itemIndex) => itemIndex !== index,
  );
}
</script>

<template>
  <div class="w-full">
    <div class="mb-3 flex items-center justify-between">
      <span class="text-xs text-gray-500">
        {{ $t('OperationRateLimiting.RulesTip') }}
      </span>
      <Button
        :disabled="props.disabled"
        size="small"
        type="primary"
        @click="addRule"
      >
        <PlusOutlined />
        {{ $t('OperationRateLimiting.AddRule') }}
      </Button>
    </div>

    <Empty
      v-if="modelValue.length === 0"
      :description="$t('OperationRateLimiting.NoRules')"
    />

    <div v-else class="flex flex-col gap-3">
      <OperationRateLimitingRuleItem
        v-for="(rule, index) in modelValue"
        :key="index"
        :disabled="props.disabled"
        :index="index"
        :model-value="rule"
        @remove="removeRule(index)"
        @update:model-value="(value) => updateRule(index, value)"
      />
    </div>
  </div>
</template>
