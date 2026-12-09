<script lang="ts" setup>
import type {
  AbpEditorFormSchema,
  AbpEditorModalFormOptions,
  AbpEditorOpenContext,
} from '@abp/components/crud/modal';

import type {
  CreateUpdateTemplateDto,
  CreateUpdateTemplateOptionDto,
  TemplateDto,
} from '../../types/templates';

import { ref } from 'vue';

import { $t } from '@vben/locales';

import { useAbpEditorModal } from '@abp/components/crud/modal';

import { useTemplatesApi } from '../../api/useTemplatesApi';

defineOptions({
  name: 'TemplateEditorModal',
});

const emit = defineEmits<{
  (event: 'saved'): void;
}>();

const { createApi, getApi, updateApi } = useTemplatesApi();

const existingOptions = ref<CreateUpdateTemplateOptionDto[]>([]);

const formSchema: AbpEditorFormSchema<CreateUpdateTemplateDto>[] = [
  {
    component: 'Input',
    fieldName: 'name',
    label: $t('AbpProjectManagement.DisplayName:Name'),
    rules: 'required',
  },
  {
    component: 'Input',
    fieldName: 'displayName',
    label: $t('AbpProjectManagement.DisplayName:DisplayName'),
    rules: 'required',
  },
  {
    component: 'Textarea',
    fieldName: 'description',
    label: $t('AbpProjectManagement.DisplayName:Description'),
  },
  {
    component: 'Input',
    fieldName: 'icon',
    label: $t('AbpProjectManagement.DisplayName:Icon'),
  },
  {
    component: 'Input',
    fieldName: 'version',
    label: $t('AbpProjectManagement.DisplayName:Version'),
    rules: 'required',
  },
  {
    component: 'Switch',
    controlClass: 'w-auto',
    fieldName: 'enabled',
    label: $t('AbpProjectManagement.DisplayName:Enabled'),
  },
  {
    component: 'InputNumber',
    fieldName: 'sort',
    label: $t('AbpProjectManagement.DisplayName:Sort'),
  },
];

const formOptions: AbpEditorModalFormOptions<CreateUpdateTemplateDto> = {
  commonConfig: {
    colon: true,
    controlClass: 'w-full',
  },
  schema: formSchema,
};

function toOptionPayload(
  options: TemplateDto['options'],
): CreateUpdateTemplateOptionDto[] {
  return (options ?? []).map((option) => {
    return {
      choices: option.choices || undefined,
      defaultValue: option.defaultValue || undefined,
      description: option.description || undefined,
      fullKey: option.fullKey || undefined,
      key: option.key,
      optional: option.optional,
      sort: option.sort,
      type: option.type,
    };
  });
}

function toPayload(values: CreateUpdateTemplateDto): CreateUpdateTemplateDto {
  return {
    description: values.description || undefined,
    displayName: values.displayName,
    enabled: values.enabled,
    icon: values.icon || undefined,
    name: values.name,
    options: existingOptions.value,
    sort: values.sort,
    version: values.version,
  };
}

function onEditorOpen(
  context: AbpEditorOpenContext<TemplateDto, CreateUpdateTemplateDto>,
) {
  existingOptions.value =
    context.mode === 'create' || !context.dto
      ? []
      : toOptionPayload(context.dto.options);
}

const [Modal, modalApi] = useAbpEditorModal<
  TemplateDto,
  CreateUpdateTemplateDto
>({
  create: async (values) => {
    return await createApi(toPayload(values));
  },
  defaultValues: () => {
    return {
      description: '',
      displayName: '',
      enabled: true,
      icon: '',
      name: '',
      options: [],
      sort: 0,
      version: '1.0.0',
    };
  },
  formOptions,
  get: getApi,
  idKey: (dto) => dto.id,
  modalOptions: {
    class: 'w-[640px]',
  },
  onOpen: onEditorOpen,
  refresh: () => {
    emit('saved');
  },
  titleKey: (dto) => dto.displayName,
  update: async (id, values) => {
    return await updateApi(id, toPayload(values));
  },
});

defineExpose({
  create: () => modalApi.create(),
  update: (dto: TemplateDto) => modalApi.update(dto),
});
</script>

<template>
  <Modal />
</template>
