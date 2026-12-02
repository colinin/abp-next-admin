<script lang="ts" setup>
import type { VxeGridPropTypes } from '@abp/ui';

import type {
  BaseFormComponentType,
  VbenFormProps,
  VbenFormSchema,
} from '@vben/common-ui';

__TableTypeImportBlock__

import { reactive } from 'vue';

import { createIconifyIcon } from '@vben/icons';
import { $t } from '@vben/locales';

import { useAbpEditorModal } from '@abp/components/crud/modal';
import { useAbpDataTable } from '@abp/components/crud/table';
import { Button } from 'ant-design-vue';

import { use__Entities__Api } from '../../api/use__Entities__Api';
import { __Entity__Permissions } from '../../constants/permissions';

defineOptions({
  name: '__Entity__Table',
});

const PlusOutlined = createIconifyIcon('ant-design:plus-outlined');

const { createApi, deleteApi, getApi, getPagedListApi, updateApi } =
  use__Entities__Api();

const defaultFormSchema: VbenFormSchema<
  BaseFormComponentType,
  Record<string, never>,
  CreateUpdate__Entity__Dto
>[] = [
__FormSchema__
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
__TableColumns__
]);

const [Table, tableApi] = useAbpDataTable<__Entity__Dto>({
  actionColumn: {
    title: $t('AbpUi.Actions'),
    width: 180,
  },
  delete: (dto) => deleteApi(dto.id),
  deleteAuth: __Entity__Permissions.Delete,
  deleteWarnMessage: (row) =>
    $t('AbpUi.ItemWillBeDeletedMessageWithFormat', [
      String((row as Record<string, any>).name ?? row.id),
    ]),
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
  titleKey: (dto) => String((dto as Record<string, any>).name ?? dto.id),
  update: updateApi,
});

function onCreate() {
  void modalApi.create();
}
</script>

<template>
  <Table :table-title="$t('__Module__.__Entity__')">
    <template #toolbar-tools>
      <Button
        v-access:code="[__Entity__Permissions.Create]"
        type="primary"
        @click="onCreate"
      >
        <PlusOutlined />
        {{ $t('__Module__.Create') }}
      </Button>
    </template>
  </Table>
  <__Entity__EditorModal />
</template>

<style scoped></style>
