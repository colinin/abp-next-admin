<script lang="ts" setup>
import type {
  AbpEditorFormSchema,
  AbpEditorModalFormOptions,
} from '@abp/components/crud/modal';
import type { VxeGridPropTypes } from '@abp/ui';

import type {
  ProjectDto,
  ProjectOptionDto,
  UpdateProjectDto,
} from '../../types/projects';

import { ref } from 'vue';

import { useVbenDrawer } from '@vben/common-ui';
import { createIconifyIcon } from '@vben/icons';
import { $t } from '@vben/locales';

import { useAbpEditorModal } from '@abp/components/crud/modal';
import { useAbpDataTable } from '@abp/components/crud/table';
import { getModalData, useNotifications } from '@abp/core';
import { Button } from 'ant-design-vue';

import { useProjectsApi } from '../../api/useProjectsApi';
import { AbpProjectManagementPermissions } from '../../constants/permissions';

defineOptions({
  name: 'ProjectOptionsDrawer',
});

const emit = defineEmits<{
  (event: 'change'): void;
}>();

const PlusOutlined = createIconifyIcon('ant-design:plus-outlined');

const { getApi, updateApi } = useProjectsApi();
const { toastSuccess } = useNotifications();

const project = ref<ProjectDto>();
const optionRows = ref<ProjectOptionDto[]>([]);

const columns: VxeGridPropTypes.Columns<ProjectOptionDto> = [
  {
    align: 'left',
    field: 'key',
    minWidth: 200,
    title: $t('AbpProjectManagement.DisplayName:Key'),
  },
  {
    align: 'left',
    field: 'value',
    minWidth: 240,
    title: $t('AbpProjectManagement.DisplayName:Value'),
  },
];

const optionFormSchema: AbpEditorFormSchema<ProjectOptionDto>[] = [
  {
    component: 'Input',
    fieldName: 'key',
    label: $t('AbpProjectManagement.DisplayName:Key'),
    rules: 'required',
  },
  {
    component: 'Input',
    fieldName: 'value',
    label: $t('AbpProjectManagement.DisplayName:Value'),
  },
];

const optionFormOptions: AbpEditorModalFormOptions<ProjectOptionDto> = {
  commonConfig: {
    colon: true,
    controlClass: 'w-full',
  },
  schema: optionFormSchema,
};

const [OptionEditorModal, optionEditorApi] = useAbpEditorModal<
  ProjectOptionDto,
  ProjectOptionDto
>({
  create: async (values) => {
    optionRows.value = [...optionRows.value, values];
    await tableApi.refresh();
  },
  defaultValues: () => {
    return {
      key: '',
      value: '',
    };
  },
  formOptions: optionFormOptions,
  get: async (key) => {
    const option = optionRows.value.find((item) => item.key === key);
    if (!option) {
      throw new Error('Project option not found.');
    }
    return option;
  },
  idKey: (dto) => dto.key,
  modalOptions: {
    class: 'w-[560px]',
  },
  titleKey: (dto) => dto.key,
  update: async (key, values) => {
    optionRows.value = optionRows.value.map((item) =>
      item.key === key ? { ...item, ...values } : item,
    );
    await tableApi.refresh();
  },
});

function toPayload(): UpdateProjectDto {
  const current = project.value!;

  return {
    options: optionRows.value.map((option) => {
      return {
        key: option.key,
        value: option.value || undefined,
      };
    }),
    packageIconUrl: current.packageIconUrl || undefined,
    packageLicenseExpression: current.packageLicenseExpression || undefined,
    packageProjectUrl: current.packageProjectUrl || undefined,
    repositoryType: current.repositoryType,
    repositoryUrl: current.repositoryUrl || undefined,
    version: current.version,
  };
}

async function load() {
  const data = getModalData<Partial<ProjectDto>>(drawerApi);
  if (!data.id) {
    return;
  }

  drawerApi.setState({ loading: true });
  try {
    const dto = await getApi(data.id);
    project.value = dto;
    optionRows.value = [...(dto.options ?? [])];
    await tableApi.refresh();
    drawerApi.setState({
      title: `${$t('AbpProjectManagement.ProjectOptions')} - ${dto.name}`,
    });
  } finally {
    drawerApi.setState({ loading: false });
  }
}

async function onSave() {
  const current = project.value;
  if (!current) {
    return;
  }

  await updateApi(current.id, toPayload());
  toastSuccess($t('AbpUi.SavedSuccessfully'));
  emit('change');
  await drawerApi.close();
}

const [Drawer, drawerApi] = useVbenDrawer<Partial<ProjectDto>>({
  class: 'w-[720px]',
  confirmText: $t('AbpUi.Save'),
  onConfirm: onSave,
  onOpened: () => {
    void tableApi.refresh();
  },
  onOpenChange: async (isOpen) => {
    if (isOpen) {
      await load();
    } else {
      project.value = undefined;
      optionRows.value = [];
    }
  },
  title: $t('AbpProjectManagement.ProjectOptions'),
});

const [Table, tableApi] = useAbpDataTable<ProjectOptionDto>({
  actionColumn: {
    title: $t('AbpUi.Actions'),
    width: 140,
  },
  delete: async (row) => {
    optionRows.value = optionRows.value.filter((item) => item.key !== row.key);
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
  rowKey: 'key',
});
</script>

<template>
  <Drawer>
    <Table :table-title="$t('AbpProjectManagement.ProjectOptions')">
      <template #toolbar-tools>
        <Button
          v-access:code="[AbpProjectManagementPermissions.Projects.Update]"
          type="primary"
          @click="optionEditorApi.create()"
        >
          <PlusOutlined />
          {{ $t('AbpProjectManagement.AddOption') }}
        </Button>
      </template>
    </Table>
    <OptionEditorModal />
  </Drawer>
</template>
