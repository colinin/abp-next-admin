<script lang="ts" setup>
import type {
  AbpEditorFormSchema,
  AbpEditorModalFormOptions,
} from '@abp/components/crud/modal';
import type { VxeGridPropTypes } from '@abp/ui';

import type {
  CreateUpdateTemplateDto,
  CreateUpdateTemplateOptionDto,
  TemplateDto,
  TemplateOptionDto,
} from '../../types/templates';

import { ref } from 'vue';

import { useVbenDrawer } from '@vben/common-ui';
import { createIconifyIcon } from '@vben/icons';
import { $t } from '@vben/locales';

import { useAbpEditorModal } from '@abp/components/crud/modal';
import { useAbpDataTable } from '@abp/components/crud/table';
import { getModalData, useNotifications } from '@abp/core';
import { Button, Switch } from 'ant-design-vue';

import { useTemplatesApi } from '../../api/useTemplatesApi';
import { AbpProjectManagementPermissions } from '../../constants/permissions';
import { TemplateOptionType } from '../../types/templates';

defineOptions({
  name: 'TemplateOptionsDrawer',
});

const emit = defineEmits<{
  (event: 'change'): void;
}>();

const PlusOutlined = createIconifyIcon('ant-design:plus-outlined');

const { getApi, updateApi } = useTemplatesApi();
const { toastSuccess } = useNotifications();

const template = ref<TemplateDto>();
const optionRows = ref<TemplateOptionDto[]>([]);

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

const columns: VxeGridPropTypes.Columns<TemplateOptionDto> = [
  {
    align: 'left',
    field: 'key',
    minWidth: 120,
    title: $t('AbpProjectManagement.DisplayName:Key'),
  },
  {
    align: 'left',
    field: 'fullKey',
    minWidth: 120,
    title: $t('AbpProjectManagement.DisplayName:FullKey'),
  },
  {
    align: 'center',
    field: 'optional',
    slots: { default: 'optional' },
    title: $t('AbpProjectManagement.DisplayName:Optional'),
    width: 90,
  },
  {
    align: 'left',
    field: 'type',
    slots: { default: 'type' },
    title: $t('AbpProjectManagement.DisplayName:Type'),
    width: 110,
  },
  {
    align: 'left',
    field: 'defaultValue',
    minWidth: 120,
    title: $t('AbpProjectManagement.DisplayName:DefaultValue'),
  },
  {
    align: 'left',
    field: 'choices',
    minWidth: 140,
    title: $t('AbpProjectManagement.DisplayName:Choices'),
  },
  {
    align: 'left',
    field: 'description',
    minWidth: 140,
    title: $t('AbpProjectManagement.DisplayName:Description'),
  },
  {
    align: 'center',
    field: 'sort',
    title: $t('AbpProjectManagement.DisplayName:Sort'),
    width: 80,
  },
];

const optionFormSchema: AbpEditorFormSchema<CreateUpdateTemplateOptionDto>[] = [
  {
    component: 'Input',
    fieldName: 'key',
    label: $t('AbpProjectManagement.DisplayName:Key'),
    rules: 'required',
  },
  {
    component: 'Input',
    fieldName: 'fullKey',
    label: $t('AbpProjectManagement.DisplayName:FullKey'),
  },
  {
    component: 'Switch',
    controlClass: 'w-auto',
    fieldName: 'optional',
    label: $t('AbpProjectManagement.DisplayName:Optional'),
  },
  {
    component: 'Select',
    componentProps: {
      options: optionTypeOptions,
    },
    fieldName: 'type',
    label: $t('AbpProjectManagement.DisplayName:Type'),
    rules: 'required',
  },
  {
    component: 'Input',
    fieldName: 'defaultValue',
    label: $t('AbpProjectManagement.DisplayName:DefaultValue'),
  },
  {
    component: 'Input',
    fieldName: 'choices',
    label: $t('AbpProjectManagement.DisplayName:Choices'),
  },
  {
    component: 'Input',
    fieldName: 'description',
    label: $t('AbpProjectManagement.DisplayName:Description'),
  },
  {
    component: 'InputNumber',
    fieldName: 'sort',
    label: $t('AbpProjectManagement.DisplayName:Sort'),
  },
];

const optionFormOptions: AbpEditorModalFormOptions<CreateUpdateTemplateOptionDto> =
  {
    commonConfig: {
      colon: true,
      controlClass: 'w-full',
    },
    schema: optionFormSchema,
  };

function getOptionTypeLabel(type: TemplateOptionType) {
  return (
    optionTypeOptions.find((item) => item.value === type)?.label ?? String(type)
  );
}

const [OptionEditorModal, optionEditorApi] = useAbpEditorModal<
  TemplateOptionDto,
  CreateUpdateTemplateOptionDto
>({
  create: async (values) => {
    optionRows.value = [
      ...optionRows.value,
      {
        ...values,
        id: crypto.randomUUID(),
      },
    ];
    await tableApi.refresh();
  },
  defaultValues: () => {
    return {
      optional: true,
      sort: optionRows.value.length,
      type: TemplateOptionType.Input,
    };
  },
  formOptions: optionFormOptions,
  get: async (id) => {
    const option = optionRows.value.find((item) => item.id === id);
    if (!option) {
      throw new Error('Template option not found.');
    }
    return option;
  },
  idKey: (dto) => dto.id,
  modalOptions: {
    class: 'w-[600px]',
  },
  titleKey: (dto) => dto.key,
  update: async (id, values) => {
    optionRows.value = optionRows.value.map((item) =>
      item.id === id ? { ...item, ...values } : item,
    );
    await tableApi.refresh();
  },
});

function toPayload(): CreateUpdateTemplateDto {
  const current = template.value!;

  return {
    description: current.description || undefined,
    displayName: current.displayName,
    enabled: current.enabled,
    icon: current.icon || undefined,
    name: current.name,
    options: optionRows.value.map((option) => {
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
    }),
    sort: current.sort,
    version: current.version,
  };
}

async function load() {
  const data = getModalData<Partial<TemplateDto>>(drawerApi);
  if (!data.id) {
    return;
  }

  drawerApi.setState({ loading: true });
  try {
    const dto = await getApi(data.id);
    template.value = dto;
    optionRows.value = [...(dto.options ?? [])].sort((x, y) => x.sort - y.sort);
    await tableApi.refresh();
    drawerApi.setState({
      title: `${$t('AbpProjectManagement.TemplateOptions')} - ${dto.displayName}`,
    });
  } finally {
    drawerApi.setState({ loading: false });
  }
}

async function onSave() {
  const current = template.value;
  if (!current) {
    return;
  }

  await updateApi(current.id, toPayload());
  toastSuccess($t('AbpUi.SavedSuccessfully'));
  emit('change');
  await drawerApi.close();
}

const [Drawer, drawerApi] = useVbenDrawer<Partial<TemplateDto>>({
  class: 'w-[900px]',
  confirmText: $t('AbpUi.Save'),
  onConfirm: onSave,
  onOpened: () => {
    void tableApi.refresh();
  },
  onOpenChange: async (isOpen) => {
    if (isOpen) {
      await load();
    } else {
      template.value = undefined;
      optionRows.value = [];
    }
  },
  title: $t('AbpProjectManagement.TemplateOptions'),
});

const [Table, tableApi] = useAbpDataTable<TemplateOptionDto>({
  actionColumn: {
    title: $t('AbpUi.Actions'),
    width: 140,
  },
  delete: async (row) => {
    optionRows.value = optionRows.value.filter((item) => item.id !== row.id);
    await tableApi.refresh();
  },
  edit: (row) => {
    void optionEditorApi.update(row);
  },
  gridOptions: {
    columns,
    height: 'auto',
    pagerConfig: {
      enabled: false,
    },
    toolbarConfig: {
      refresh: false,
    },
  },
  load: async () => {
    return {
      items: optionRows.value,
      totalCount: optionRows.value.length,
    };
  },
});
</script>

<template>
  <Drawer>
    <Table :table-title="$t('AbpProjectManagement.TemplateOptions')">
      <template #toolbar-tools>
        <Button
          v-access:code="[AbpProjectManagementPermissions.Templates.Update]"
          type="primary"
          @click="optionEditorApi.create()"
        >
          <PlusOutlined />
          {{ $t('AbpProjectManagement.AddOption') }}
        </Button>
      </template>
      <template #optional="{ row }">
        <Switch :checked="row.optional" disabled size="small" />
      </template>
      <template #type="{ row }">
        {{ getOptionTypeLabel(row.type) }}
      </template>
    </Table>
    <OptionEditorModal />
  </Drawer>
</template>
