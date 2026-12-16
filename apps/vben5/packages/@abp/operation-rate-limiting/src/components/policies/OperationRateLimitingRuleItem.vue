<script lang="ts" setup>
import type { OperationRateLimitingRuleFormValue } from '../../types/policies';

import { nextTick, watch } from 'vue';

import { useVbenForm } from '@vben/common-ui';
import { createIconifyIcon } from '@vben/icons';
import { $t } from '@vben/locales';

import { TimeSpanInput } from '@abp/components/time-span';
import { Button } from 'ant-design-vue';

import {
  OperationRateLimitingAlgorithms,
  OperationRateLimitingPartitionType,
} from '../../types/policies';
import OperationRateLimitingPropertiesEditor from './OperationRateLimitingPropertiesEditor.vue';

defineOptions({
  name: 'OperationRateLimitingRuleItem',
});

const props = defineProps<{
  disabled?: boolean;
  index: number;
  modelValue: OperationRateLimitingRuleFormValue;
}>();

const emit = defineEmits<{
  (event: 'remove'): void;
  (event: 'update:modelValue', value: OperationRateLimitingRuleFormValue): void;
}>();

const DeleteOutlined = createIconifyIcon('ant-design:delete-outlined');

let syncing = false;

const algorithmOptions = [
  {
    label: $t('OperationRateLimiting.Algorithm:FixedWindow'),
    value: OperationRateLimitingAlgorithms.FixedWindow,
  },
  {
    label: $t('OperationRateLimiting.Algorithm:SlidingWindow'),
    value: OperationRateLimitingAlgorithms.SlidingWindow,
  },
  {
    label: $t('OperationRateLimiting.Algorithm:TokenBucket'),
    value: OperationRateLimitingAlgorithms.TokenBucket,
  },
  {
    label: $t('OperationRateLimiting.Algorithm:Concurrency'),
    value: OperationRateLimitingAlgorithms.Concurrency,
  },
];

const partitionOptions = [
  {
    label: $t('OperationRateLimiting.PartitionType:Parameter'),
    value: OperationRateLimitingPartitionType.Parameter,
  },
  {
    label: $t('OperationRateLimiting.PartitionType:CurrentUser'),
    value: OperationRateLimitingPartitionType.CurrentUser,
  },
  {
    label: $t('OperationRateLimiting.PartitionType:CurrentTenant'),
    value: OperationRateLimitingPartitionType.CurrentTenant,
  },
  {
    label: $t('OperationRateLimiting.PartitionType:ClientIp'),
    value: OperationRateLimitingPartitionType.ClientIp,
  },
  {
    label: $t('OperationRateLimiting.PartitionType:Email'),
    value: OperationRateLimitingPartitionType.Email,
  },
  {
    label: $t('OperationRateLimiting.PartitionType:PhoneNumber'),
    value: OperationRateLimitingPartitionType.PhoneNumber,
  },
  {
    label: $t('OperationRateLimiting.PartitionType:Custom'),
    value: OperationRateLimitingPartitionType.Custom,
  },
];

const [Form, formApi] = useVbenForm<OperationRateLimitingRuleFormValue>({
  commonConfig: {
    colon: true,
    controlClass: 'w-full',
    labelWidth: 140,
  },
  handleValuesChange: (values) => {
    if (syncing) {
      return;
    }

    emit('update:modelValue', {
      ...props.modelValue,
      ...values,
    });
  },
  schema: [
    {
      component: 'Input',
      fieldName: 'name',
      label: $t('OperationRateLimiting.DisplayName:RuleName'),
      rules: 'required',
    },
    {
      component: 'Select',
      componentProps: {
        options: algorithmOptions,
      },
      fieldName: 'algorithm',
      label: $t('OperationRateLimiting.DisplayName:Algorithm'),
      rules: 'required',
    },
    {
      component: TimeSpanInput,
      fieldName: 'duration',
      label: $t('OperationRateLimiting.DisplayName:Duration'),
      rules: 'required',
    },
    {
      component: 'InputNumber',
      componentProps: {
        class: 'w-full',
        min: 0,
      },
      fieldName: 'maxCount',
      label: $t('OperationRateLimiting.DisplayName:MaxCount'),
      rules: 'required',
    },
    {
      component: 'Select',
      componentProps: {
        options: partitionOptions,
      },
      fieldName: 'partitionType',
      label: $t('OperationRateLimiting.DisplayName:PartitionType'),
    },
    {
      component: 'Input',
      dependencies: {
        if: (values) =>
          values.partitionType === OperationRateLimitingPartitionType.Custom,
        triggerFields: ['partitionType'],
      },
      fieldName: 'partitionResolverName',
      label: $t('OperationRateLimiting.DisplayName:PartitionResolverName'),
    },
    {
      component: 'Checkbox',
      fieldName: 'isMultiTenancyEnabled',
      label: $t('OperationRateLimiting.DisplayName:IsMultiTenancyEnabled'),
      renderComponentContent: () => {
        return {
        default: () => [
          $t('OperationRateLimiting.DisplayName:IsMultiTenancyEnabled'),
        ],
        };
      },
    },
    {
      component: 'Input',
      fieldName: 'errorCode',
      label: $t('OperationRateLimiting.DisplayName:ErrorCode'),
    },
    {
      component: OperationRateLimitingPropertiesEditor,
      fieldName: 'properties',
      label: $t('OperationRateLimiting.DisplayName:Properties'),
    },
  ],
  showDefaultActions: false,
});

watch(
  () => props.modelValue,
  async (value) => {
    syncing = true;
    await formApi.setValues(value);
    await nextTick();
    syncing = false;
  },
  { deep: true, immediate: true },
);

watch(
  () => props.disabled,
  (disabled) => {
    formApi.setState((prev) => ({
      commonConfig: {
        ...prev.commonConfig,
        disabled,
      },
    }));
  },
  { immediate: true },
);
</script>

<template>
  <div class="rounded-md border border-solid border-gray-200 p-3">
    <div class="mb-3 flex items-center justify-between">
      <span class="text-sm font-medium">
        {{ $t('OperationRateLimiting.Rule') }} {{ props.index + 1 }}
      </span>
      <Button
        :disabled="props.disabled"
        danger
        size="small"
        type="text"
        @click="emit('remove')"
      >
        <DeleteOutlined />
        {{ $t('OperationRateLimiting.RemoveRule') }}
      </Button>
    </div>
    <Form />
  </div>
</template>
