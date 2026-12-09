<script setup lang="ts">
import type { VxeGridPropTypes } from '@abp/ui';

import type { ActionItem, VbenFormProps } from '@vben/common-ui';

import type { TemplateDto } from '../../types/templates';

import { computed, reactive, useTemplateRef } from 'vue';

import { globalShareState, useVbenDrawer, useVbenModal } from '@vben/common-ui';
import { createIconifyIcon } from '@vben/icons';
import { $t } from '@vben/locales';

import { useAbpDataTable } from '@abp/components/crud/table';
import { Switch } from 'ant-design-vue';

import { useTemplatesApi } from '../../api/useTemplatesApi';
import { AbpProjectManagementPermissions } from '../../constants/permissions';
import TemplateEditorModal from './TemplateEditorModal.vue';
import TemplateOptionsDrawer from './TemplateOptionsDrawer.vue';
import TemplatePackageModal from './TemplatePackageModal.vue';

defineOptions({
  name: 'TemplateTable',
});

interface TemplateEditorApi {
  create: () => Promise<void>;
  update: (dto: TemplateDto) => Promise<void>;
}

const PlusOutlined = createIconifyIcon('ant-design:plus-outlined');
const SettingOutlined = createIconifyIcon('ant-design:setting-outlined');
const UploadOutlined = createIconifyIcon('ant-design:upload-outlined');
const ButtonComponent = computed(
  () => globalShareState.getComponents()?.Button,
);

const editorRef = useTemplateRef<TemplateEditorApi>('template-editor');

const { deleteApi, getPagedListApi } = useTemplatesApi();

const formOptions: VbenFormProps = {
  collapsed: false,
  resetButtonOptions: {
    show: false,
  },
  schema: [
    {
      component: 'Input',
      componentProps: {
        allowClear: true,
        autocomplete: 'off',
      },
      fieldName: 'filter',
      formItemClass: 'col-span-2 items-baseline',
      label: $t('AbpUi.Search'),
    },
    {
      component: 'Checkbox',
      fieldName: 'enabled',
      label: $t('AbpProjectManagement.DisplayName:Enabled'),
    },
  ],
  showCollapseButton: false,
  submitOnEnter: true,
};

const columns = reactive<VxeGridPropTypes.Columns<TemplateDto>>([
  {
    align: 'left',
    field: 'name',
    minWidth: 120,
    sortable: true,
    title: $t('AbpProjectManagement.DisplayName:Name'),
  },
  {
    align: 'left',
    field: 'displayName',
    minWidth: 150,
    title: $t('AbpProjectManagement.DisplayName:DisplayName'),
  },
  {
    align: 'left',
    field: 'version',
    minWidth: 100,
    title: $t('AbpProjectManagement.DisplayName:Version'),
  },
  {
    align: 'center',
    field: 'enabled',
    slots: { default: 'enabled' },
    title: $t('AbpProjectManagement.DisplayName:Enabled'),
    width: 100,
  },
  {
    align: 'center',
    field: 'sort',
    sortable: true,
    title: $t('AbpProjectManagement.DisplayName:Sort'),
    width: 100,
  },
  {
    align: 'center',
    field: 'options',
    slots: { default: 'options' },
    title: $t('AbpProjectManagement.DisplayName:Options'),
    width: 120,
  },
  {
    align: 'left',
    field: 'packagePath',
    slots: { default: 'packagePath' },
    title: $t('AbpProjectManagement.TemplatePackage'),
    width: 200,
  },
]);

const [TemplatePackageModalWrapper, templatePackageApi] = useVbenModal<
  Partial<TemplateDto>
>({
  connectedComponent: TemplatePackageModal,
});

const [TemplateOptionsDrawerWrapper, templateOptionsApi] = useVbenDrawer<
  Partial<TemplateDto>
>({
  connectedComponent: TemplateOptionsDrawer,
});

function onUploadPackage(row: TemplateDto) {
  templatePackageApi.setData(row);
  templatePackageApi.open();
}

function onOpenOptions(row: TemplateDto) {
  templateOptionsApi.setData(row);
  templateOptionsApi.open();
}

function getDropdownActions(row: TemplateDto): ActionItem[] {
  return [
    {
      auth: AbpProjectManagementPermissions.Templates.Update,
      icon: SettingOutlined,
      key: 'options',
      onClick: () => onOpenOptions(row),
      text: $t('AbpProjectManagement.TemplateOptions'),
    },
    {
      auth: AbpProjectManagementPermissions.Templates.Update,
      icon: UploadOutlined,
      key: 'upload-package',
      onClick: () => onUploadPackage(row),
      text: $t('AbpProjectManagement.UploadTemplatePackage'),
    },
  ];
}

const [Table, tableApi] = useAbpDataTable<TemplateDto>({
  actionColumn: {
    title: $t('AbpUi.Actions'),
    width: 180,
  },
  delete: (dto) => deleteApi(dto.id),
  deleteAuth: AbpProjectManagementPermissions.Templates.Delete,
  deleteWarnMessage: (row) =>
    $t('AbpUi.ItemWillBeDeletedMessageWithFormat', [
      row.displayName || row.name,
    ]),
  dropdownActions: getDropdownActions,
  edit: (row) => editorRef.value?.update(row),
  editAuth: AbpProjectManagementPermissions.Templates.Update,
  formOptions,
  gridOptions: {
    columns,
    height: 'auto',
    keepSource: true,
    toolbarConfig: {
      refresh: true,
      refreshOptions: {
        code: 'query',
      },
    },
  },
  load: async ({ pager, searchValues, sortable }) =>
    await getPagedListApi({
      maxResultCount: pager.maxResultCount,
      skipCount: pager.skipCount,
      sorting: sortable?.sorting,
      ...searchValues,
    }),
});

function onCreate() {
  void editorRef.value?.create();
}

async function onSaved() {
  await tableApi.refresh();
}
</script>

<template>
  <Table :table-title="$t('AbpProjectManagement.Templates')">
    <template #toolbar-tools>
      <component
        v-access:code="[AbpProjectManagementPermissions.Templates.Create]"
        :is="ButtonComponent"
        type="primary"
        @click="onCreate"
      >
        <PlusOutlined />
        {{ $t('AbpProjectManagement.Templates:AddNew') }}
      </component>
    </template>
    <template #enabled="{ row }">
      <Switch :checked="row.enabled" disabled size="small" />
    </template>
    <template #options="{ row }">{{ row.options?.length ?? 0 }}</template>
    <template #packagePath="{ row }">{{ row.packagePath ?? '' }}</template>
  </Table>
  <TemplateEditorModal ref="template-editor" @saved="onSaved" />
  <TemplatePackageModalWrapper @change="onSaved" />
  <TemplateOptionsDrawerWrapper @change="onSaved" />
</template>

<style scoped></style>
