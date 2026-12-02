<script lang="ts" setup>
import type { VxeGridPropTypes } from '@abp/ui';

import type {
  BaseFormComponentType,
  VbenFormProps,
  VbenFormSchema,
} from '@vben/common-ui';

import type { __Entity__Dto, CreateUpdate__Entity__Dto } from '../../types/__entities__';

import { computed, reactive } from 'vue';

import { globalShareState } from '@vben/common-ui';
import { createIconifyIcon } from '@vben/icons';
import { $t } from '@vben/locales';

import { useAbpEditorModal } from '@abp/components/crud/modal';
import { useAbpDataTable } from '@abp/components/crud/table';
import { Switch } from 'ant-design-vue';

import { use__Entities__Api } from '../../api/use__Entities__Api';
import { __Entity__Permissions } from '../../constants/permissions';

defineOptions({
  name: '__Entity__Table',
});

const PlusOutlined = createIconifyIcon('ant-design:plus-outlined');
const ButtonComponent = computed(
  () => globalShareState.getComponents()?.Button,
);

const { createApi, deleteApi, getApi, getPagedListApi, updateApi } =
  use__Entities__Api();

const defaultFormSchema: VbenFormSchema<
  BaseFormComponentType,
  Record<string, never>,
  CreateUpdate__Entity__Dto
>[] = [
  {
    component: 'Input',
    fieldName: 'name',
    label: $t('abp.__module__.name'),
    rules: 'required',
  },
  {
    component: 'Textarea',
    fieldName: 'description',
    label: $t('abp.__module__.description'),
  },
  {
    component: 'Switch',
    defaultValue: true,
    fieldName: 'enabled',
    label: $t('abp.__module__.enabled'),
  },
];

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
  ],
  showCollapseButton: false,
  submitOnEnter: true,
};

const columns = reactive<VxeGridPropTypes.Columns<__Entity__Dto>>([
  {
    align: 'center',
    type: 'checkbox',
  },
  {
    align: 'left',
    field: 'name',
    minWidth: 150,
    sortable: true,
    title: $t('abp.__module__.name'),
  },
  {
    align: 'left',
    field: 'description',
    minWidth: 200,
    title: $t('abp.__module__.description'),
  },
  {
    align: 'center',
    field: 'enabled',
    slots: { default: 'enabled' },
    title: $t('abp.__module__.enabled'),
    width: 100,
  },
  {
    align: 'left',
    cellType: 'date',
    field: 'creationTime',
    formatter: 'AutoFormatDate',
    minWidth: 180,
    sortable: true,
    title: $t('abp.__module__.createdAt'),
  },
]);

const [Table, tableApi] = useAbpDataTable<__Entity__Dto>({
  actionColumn: {
    title: $t('AbpUi.Actions'),
    width: 180,
  },
  delete: (dto) => deleteApi(dto.id),
  deleteAuth: __Entity__Permissions.Delete,
  deleteWarnMessage: (row) =>
    $t('AbpUi.ItemWillBeDeletedMessageWithFormat', [row.name]),
  edit: (row) => modalApi.open(row),
  editAuth: __Entity__Permissions.Update,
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

const [__Entity__EditorModal, modalApi] = useAbpEditorModal<
  __Entity__Dto,
  CreateUpdate__Entity__Dto
>({
  create: createApi,
  formOptions: {
    commonConfig: {
      colon: true,
      controlClass: 'w-full',
    },
    schema: defaultFormSchema,
  },
  get: getApi,
  idKey: (dto) => dto.id,
  refresh: async () => {
    await tableApi.refresh();
  },
  titleKey: (dto) => dto.name,
  update: updateApi,
});

function onCreate() {
  void modalApi.create();
}
</script>

<template>
  <Table :table-title="$t('abp.__module__.__entities__')">
    <template #toolbar-tools>
      <component
        v-access:code="[__Entity__Permissions.Create]"
        :is="ButtonComponent"
        type="primary"
        @click="onCreate"
      >
        <PlusOutlined />
        {{ $t('abp.__module__.create') }}
      </component>
    </template>
    <template #enabled="{ row }">
      <Switch :checked="row.enabled" disabled size="small" />
    </template>
  </Table>
  <__Entity__EditorModal />
</template>

<style scoped></style>
