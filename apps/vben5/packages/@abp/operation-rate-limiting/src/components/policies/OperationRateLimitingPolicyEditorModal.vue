<script lang="ts" setup>
import type {
  AbpEditorFormSchema,
  AbpEditorModalFormOptions,
} from '@abp/components/crud/modal';

import type {
  CreateUpdateOperationRateLimitingPolicyDto,
  OperationRateLimitingPolicyDto,
  OperationRateLimitingPolicyFormValues,
  OperationRateLimitingRuleFormValue,
} from '../../types/policies';

import { $t } from '@vben/locales';

import { useAbpEditorModal } from '@abp/components/crud/modal';

import { useOperationRateLimitingPoliciesApi } from '../../api/useOperationRateLimitingPoliciesApi';
import { createDefaultRule } from '../../types/policies';
import OperationRateLimitingRulesEditor from './OperationRateLimitingRulesEditor.vue';

defineOptions({
  name: 'OperationRateLimitingPolicyEditorModal',
});

const emit = defineEmits<{
  (event: 'saved'): void;
}>();

interface OperationRateLimitingPolicyEditorDto
  extends OperationRateLimitingPolicyFormValues {
  id: string;
}

const { createApi, getApi, updateApi } = useOperationRateLimitingPoliciesApi();

const formSchema: AbpEditorFormSchema<OperationRateLimitingPolicyFormValues>[] = [
  {
    component: 'Checkbox',
    controlClass: 'w-auto',
    fieldName: 'isEnabled',
    label: $t('OperationRateLimiting.DisplayName:IsEnabled'),
    tabKey: 'basic',
    renderComponentContent: () => {
      return {
        default: () => [$t('OperationRateLimiting.DisplayName:IsEnabled')],
      };
    },
  },
  {
    component: 'Input',
    fieldName: 'name',
    label: $t('OperationRateLimiting.DisplayName:Name'),
    rules: 'required',
    tabKey: 'basic',
  },
  {
    component: 'Input',
    fieldName: 'displayName',
    label: $t('OperationRateLimiting.DisplayName:DisplayName'),
    tabKey: 'basic',
  },
  {
    component: 'Input',
    fieldName: 'errorCode',
    label: $t('OperationRateLimiting.DisplayName:ErrorCode'),
    tabKey: 'basic',
  },
  {
    component: OperationRateLimitingRulesEditor,
    fieldName: 'rules',
    label: '',
    labelWidth: 0,
    tabKey: 'rules',
  },
];

const formOptions: AbpEditorModalFormOptions<OperationRateLimitingPolicyFormValues> = {
  commonConfig: {
    colon: true,
    controlClass: 'w-full',
    labelWidth: 150,
  },
  schema: formSchema,
  tabs: [
    { key: 'basic', title: $t('OperationRateLimiting.BasicInfo') },
    { key: 'rules', title: $t('OperationRateLimiting.DisplayName:Rules') },
  ],
};

function toRulePayload(rule: OperationRateLimitingRuleFormValue) {
  if (!rule.name?.trim()) {
    throw new Error($t('OperationRateLimiting.RuleNameRequired'));
  }
  if (!rule.algorithm) {
    throw new Error($t('OperationRateLimiting.AlgorithmRequired'));
  }
  if (!rule.duration?.trim()) {
    throw new Error($t('OperationRateLimiting.DurationRequired'));
  }

  return {
    algorithm: rule.algorithm,
    duration: rule.duration.trim(),
    errorCode: rule.errorCode?.trim() || undefined,
    isMultiTenancyEnabled: rule.isMultiTenancyEnabled,
    maxCount: rule.maxCount ?? 0,
    name: rule.name.trim(),
    partitionResolverName: rule.partitionResolverName?.trim() || undefined,
    partitionType: rule.partitionType,
    properties: { ...rule.properties },
  };
}

function toPayload(
  values: OperationRateLimitingPolicyFormValues,
): CreateUpdateOperationRateLimitingPolicyDto {
  return {
    displayName: values.displayName?.trim() || undefined,
    errorCode: values.errorCode?.trim() || undefined,
    isEnabled: values.isEnabled,
    name: values.name.trim(),
    rules: values.rules.map((rule) => toRulePayload(rule)),
  };
}

function toEditorDto(
  dto: OperationRateLimitingPolicyDto,
): OperationRateLimitingPolicyEditorDto {
  return {
    displayName: dto.displayName ?? '',
    errorCode: dto.errorCode ?? '',
    id: dto.id,
    isEnabled: dto.isEnabled,
    name: dto.name,
    rules: (dto.rules ?? []).map((rule) => ({
      algorithm: rule.algorithm,
      duration: rule.duration ?? '00:01:00',
      errorCode: rule.errorCode ?? '',
      isMultiTenancyEnabled: rule.isMultiTenancyEnabled,
      maxCount: rule.maxCount,
      name: rule.name,
      partitionResolverName: rule.partitionResolverName ?? '',
      partitionType: rule.partitionType,
      properties: { ...(rule.properties ?? {}) },
    })),
  };
}

async function getEditorDto(
  id: string,
): Promise<OperationRateLimitingPolicyEditorDto> {
  return toEditorDto(await getApi(id));
}

const [Modal, modalApi] = useAbpEditorModal<
  OperationRateLimitingPolicyEditorDto,
  OperationRateLimitingPolicyFormValues
>({
  create: async (values) => await createApi(toPayload(values)),
  defaultValues: () => {
    return {
      displayName: '',
      errorCode: '',
      isEnabled: true,
      name: '',
      rules: [createDefaultRule()],
    };
  },
  formOptions,
  get: getEditorDto,
  idKey: (dto) => dto.id,
  modalOptions: {
    class: 'w-[960px]',
  },
  refresh: () => {
    emit('saved');
  },
  titleKey: (dto) => dto.name,
  update: async (id, values) => await updateApi(id, toPayload(values)),
});

defineExpose({
  create: () => modalApi.create(),
  update: (dto: OperationRateLimitingPolicyDto) => modalApi.update(dto.id),
});
</script>

<template>
  <Modal />
</template>
