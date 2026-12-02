<script setup lang="ts">
import type {
  AbpEditorFormSchema,
  AbpEditorModalFormOptions,
  AbpEditorOpenContext,
} from '@abp/components/crud/modal';
import type { TableColumnsType } from 'ant-design-vue';

import type {
  CreateUpdateTemplateDto,
  CreateUpdateTemplateOptionDto,
  TemplateDto,
} from '../../types/templates';

import { ref } from 'vue';

import { createIconifyIcon } from '@vben/icons';
import { $t } from '@vben/locales';

import { useAbpEditorModal } from '@abp/components/crud/modal';
import { useNotifications } from '@abp/core';
import {
  Button,
  Input,
  InputNumber,
  Select,
  Switch,
  Table,
} from 'ant-design-vue';

import { useTemplatesApi } from '../../api/useTemplatesApi';
import { TemplateOptionType } from '../../types/templates';

defineOptions({
  name: 'TemplateEditorModal',
});

const emit = defineEmits<{
  (event: 'saved'): void;
}>();

const PlusOutlined = createIconifyIcon('ant-design:plus-outlined');
const DeleteOutlined = createIconifyIcon('ant-design:delete-outlined');

/** 模板选项编辑行，uid 仅用于表格行标识 */
interface TemplateOptionRow extends CreateUpdateTemplateOptionDto {
  uid: number;
}

const { toastError } = useNotifications();
const { createApi, getApi, updateApi } = useTemplatesApi();

const optionRows = ref<TemplateOptionRow[]>([]);
let optionSeed = 0;

const optionTypeOptions = [
  {
    label: $t('AbpProjectManagement.Options:Empty'),
    value: TemplateOptionType.Empty,
  },
  {
    label: $t('AbpProjectManagement.Options:Input'),
    value: TemplateOptionType.Input,
  },
  {
    label: $t('AbpProjectManagement.Options:Options'),
    value: TemplateOptionType.Options,
  },
];

const optionColumns: TableColumnsType<TemplateOptionRow> = [
  {
    align: 'left',
    dataIndex: 'key',
    title: $t('AbpProjectManagement.DisplayName:Key'),
    width: 140,
  },
  {
    align: 'left',
    dataIndex: 'fullKey',
    title: $t('AbpProjectManagement.DisplayName:FullKey'),
    width: 140,
  },
  {
    align: 'center',
    dataIndex: 'optional',
    title: $t('AbpProjectManagement.DisplayName:Optional'),
    width: 80,
  },
  {
    align: 'left',
    dataIndex: 'type',
    title: $t('AbpProjectManagement.DisplayName:Type'),
    width: 120,
  },
  {
    align: 'left',
    dataIndex: 'defaultValue',
    title: $t('AbpProjectManagement.DisplayName:DefaultValue'),
    width: 140,
  },
  {
    align: 'left',
    dataIndex: 'choices',
    title: $t('AbpProjectManagement.DisplayName:Choices'),
    width: 150,
  },
  {
    align: 'left',
    dataIndex: 'description',
    title: $t('AbpProjectManagement.DisplayName:Description'),
    width: 150,
  },
  {
    align: 'center',
    dataIndex: 'sort',
    title: $t('AbpProjectManagement.DisplayName:Sort'),
    width: 90,
  },
  {
    align: 'center',
    dataIndex: 'action',
    title: $t('AbpUi.Actions'),
    width: 70,
  },
];

const formSchema: AbpEditorFormSchema<CreateUpdateTemplateDto>[] = [
  {
    component: 'Input',
    fieldName: 'name',
    label: $t('AbpProjectManagement.DisplayName:Name'),
    rules: 'required',
    tabKey: 'basic',
  },
  {
    component: 'Input',
    fieldName: 'displayName',
    label: $t('AbpProjectManagement.DisplayName:DisplayName'),
    rules: 'required',
    tabKey: 'basic',
  },
  {
    component: 'Textarea',
    fieldName: 'description',
    label: $t('AbpProjectManagement.DisplayName:Description'),
    tabKey: 'basic',
  },
  {
    component: 'Input',
    fieldName: 'icon',
    label: $t('AbpProjectManagement.DisplayName:Icon'),
    tabKey: 'basic',
  },
  {
    component: 'Input',
    fieldName: 'version',
    label: $t('AbpProjectManagement.DisplayName:Version'),
    rules: 'required',
    tabKey: 'basic',
  },
  {
    component: 'Switch',
    controlClass: 'w-auto',
    fieldName: 'enabled',
    label: $t('AbpProjectManagement.DisplayName:Enabled'),
    tabKey: 'basic',
  },
  {
    component: 'InputNumber',
    fieldName: 'sort',
    label: $t('AbpProjectManagement.DisplayName:Sort'),
    tabKey: 'basic',
  },
  {
    // 仅作为模板选项编辑器的挂载点，实际内容由 #form-options 插槽渲染
    component: 'Input',
    fieldName: 'options',
    formItemClass: 'col-span-1 sm:col-span-2 md:col-span-3',
    hideLabel: true,
    label: '',
    tabKey: 'options',
  },
];

const formOptions: AbpEditorModalFormOptions<CreateUpdateTemplateDto> = {
  commonConfig: {
    colon: true,
    controlClass: 'w-full',
  },
  schema: formSchema,
  tabs: [
    { key: 'basic', title: $t('AbpProjectManagement.BasicInfo') },
    { key: 'options', title: $t('AbpProjectManagement.TemplateOptions') },
  ],
};

function onCreateRow(): TemplateOptionRow {
  optionSeed += 1;
  return {
    key: '',
    optional: true,
    sort: optionRows.value.length,
    type: TemplateOptionType.Input,
    uid: optionSeed,
  };
}

function onAddOption() {
  optionRows.value.push(onCreateRow());
}

function onRemoveOption(row: Record<string, any>) {
  optionRows.value = optionRows.value.filter((item) => item.uid !== row.uid);
}

function toOptionPayload(): CreateUpdateTemplateOptionDto[] {
  return optionRows.value.map((row) => {
    return {
      choices: row.choices || undefined,
      defaultValue: row.defaultValue || undefined,
      description: row.description || undefined,
      fullKey: row.fullKey || undefined,
      key: row.key.trim(),
      optional: row.optional,
      sort: row.sort ?? 0,
      type: row.type,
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
    options: toOptionPayload(),
    sort: values.sort,
    version: values.version,
  };
}

function validateOptionRows(): boolean {
  if (optionRows.value.some((row) => row.key.trim() === '')) {
    toastError($t('AbpProjectManagement.Required'));
    return false;
  }
  return true;
}

function onEditorOpen(
  context: AbpEditorOpenContext<TemplateDto, CreateUpdateTemplateDto>,
) {
  const { dto, mode } = context;
  optionRows.value = [];
  if (mode === 'create' || !dto) {
    return;
  }
  optionRows.value = (dto.options ?? []).map((option) => {
    optionSeed += 1;
    return {
      choices: option.choices,
      defaultValue: option.defaultValue,
      description: option.description,
      fullKey: option.fullKey,
      key: option.key,
      optional: option.optional,
      sort: option.sort,
      type: option.type,
      uid: optionSeed,
    };
  });
}

const [Modal, modalApi] = useAbpEditorModal<
  TemplateDto,
  CreateUpdateTemplateDto
>({
  create: async (values) => {
    if (!validateOptionRows()) {
      throw new Error('The template option key is required.');
    }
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
    class: 'w-[1100px]',
  },
  onOpen: onEditorOpen,
  refresh: () => {
    emit('saved');
  },
  titleKey: (dto) => dto.displayName,
  update: async (id, values) => {
    if (!validateOptionRows()) {
      throw new Error('The template option key is required.');
    }
    return await updateApi(id, toPayload(values));
  },
});

defineExpose({
  create: () => modalApi.create(),
  update: (dto: TemplateDto) => modalApi.update(dto),
});
</script>

<template>
  <Modal>
    <template #form-options>
      <div class="flex flex-col gap-2 pb-2">
        <Table
          bordered
          row-key="uid"
          size="small"
          :columns="optionColumns"
          :data-source="optionRows"
          :pagination="false"
          :scroll="{ x: 1050 }"
        >
          <template #bodyCell="{ column, record }">
            <template v-if="column.dataIndex === 'key'">
              <Input
                v-model:value="record.key"
                allow-clear
                autocomplete="off"
                :status="record.key ? undefined : 'error'"
              />
            </template>
            <template v-else-if="column.dataIndex === 'fullKey'">
              <Input
                v-model:value="record.fullKey"
                allow-clear
                autocomplete="off"
              />
            </template>
            <template v-else-if="column.dataIndex === 'optional'">
              <Switch v-model:checked="record.optional" size="small" />
            </template>
            <template v-else-if="column.dataIndex === 'type'">
              <Select
                v-model:value="record.type"
                class="w-full"
                :options="optionTypeOptions"
              />
            </template>
            <template v-else-if="column.dataIndex === 'defaultValue'">
              <Input
                v-model:value="record.defaultValue"
                allow-clear
                autocomplete="off"
              />
            </template>
            <template v-else-if="column.dataIndex === 'choices'">
              <Input
                v-model:value="record.choices"
                allow-clear
                autocomplete="off"
                :disabled="record.type !== TemplateOptionType.Options"
              />
            </template>
            <template v-else-if="column.dataIndex === 'description'">
              <Input
                v-model:value="record.description"
                allow-clear
                autocomplete="off"
              />
            </template>
            <template v-else-if="column.dataIndex === 'sort'">
              <InputNumber
                v-model:value="record.sort"
                class="w-full"
                :min="0"
              />
            </template>
            <template v-else-if="column.dataIndex === 'action'">
              <Button danger type="link" @click="onRemoveOption(record)">
                <template #icon>
                  <DeleteOutlined />
                </template>
              </Button>
            </template>
          </template>
        </Table>
        <Button block type="dashed" @click="onAddOption">
          <template #icon>
            <PlusOutlined />
          </template>
          {{ $t('AbpProjectManagement.AddOption') }}
        </Button>
      </div>
    </template>
  </Modal>
</template>

<style scoped></style>
