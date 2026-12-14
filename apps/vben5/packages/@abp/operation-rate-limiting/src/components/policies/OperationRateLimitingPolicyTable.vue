<script lang="ts" setup>
import type { VxeGridPropTypes } from '@abp/ui';

import type { VbenFormProps } from '@vben/common-ui';

import type {
  OperationRateLimitingPolicyDto,
  OperationRateLimitingRuleDto,
} from '../../types/policies';

import { computed, reactive, useTemplateRef } from 'vue';

import { globalShareState } from '@vben/common-ui';
import { createIconifyIcon } from '@vben/icons';
import { $t } from '@vben/locales';

import { useAbpDataTable } from '@abp/components/crud/table';
import { Switch } from 'ant-design-vue';

import { useOperationRateLimitingPoliciesApi } from '../../api/useOperationRateLimitingPoliciesApi';
import { OperationRateLimitingManagementPermissions } from '../../constants/permissions';
import OperationRateLimitingPolicyEditorModal from './OperationRateLimitingPolicyEditorModal.vue';

defineOptions({
  name: 'OperationRateLimitingPolicyTable',
});

interface PolicyEditorApi {
  create: () => Promise<void>;
  update: (dto: OperationRateLimitingPolicyDto) => Promise<void>;
}

const PlusOutlined = createIconifyIcon('ant-design:plus-outlined');
const ButtonComponent = computed(
  () => globalShareState.getComponents()?.Button,
);

const editorRef = useTemplateRef<PolicyEditorApi>('editor');
const { deleteApi, getPagedListApi } = useOperationRateLimitingPoliciesApi();

const formOptions: VbenFormProps = {
  collapsed: false,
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

const columns = reactive<VxeGridPropTypes.Columns<OperationRateLimitingPolicyDto>>([
  {
    align: 'left',
    field: 'name',
    minWidth: 180,
    sortable: true,
    title: $t('OperationRateLimiting.DisplayName:Name'),
  },
  {
    align: 'left',
    field: 'displayName',
    minWidth: 160,
    sortable: true,
    title: $t('OperationRateLimiting.DisplayName:DisplayName'),
  },
  {
    align: 'center',
    field: 'isEnabled',
    slots: { default: 'isEnabled' },
    title: $t('OperationRateLimiting.DisplayName:IsEnabled'),
    width: 100,
  },
  {
    align: 'left',
    field: 'rules',
    minWidth: 300,
    showOverflow: 'tooltip',
    slots: { default: 'rules' },
    title: $t('OperationRateLimiting.DisplayName:Rules'),
  },
]);

const [Table, tableApi] = useAbpDataTable<OperationRateLimitingPolicyDto>({
  actionColumn: {
    title: $t('AbpUi.Actions'),
    width: 180,
  },
  delete: (dto) => deleteApi(dto.id),
  deleteAuth: OperationRateLimitingManagementPermissions.Policies.Delete,
  deleteWarnMessage: (row) =>
    $t('OperationRateLimiting.DeleteWarn', [row.name]),
  edit: (row) => editorRef.value?.update(row),
  editAuth: OperationRateLimitingManagementPermissions.Policies.Update,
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
      filter: searchValues.filter,
      maxResultCount: pager.maxResultCount,
      skipCount: pager.skipCount,
      sorting: sortable?.sorting,
    }),
});

function formatRule(rule: OperationRateLimitingRuleDto): string {
  return `${rule.name} (${rule.algorithm}, ${rule.maxCount}/${rule.duration})`;
}

function formatRules(rules?: OperationRateLimitingRuleDto[]): string {
  return (rules ?? []).map(formatRule).join('; ');
}

function onCreate() {
  void editorRef.value?.create();
}

async function onSaved() {
  await tableApi.refresh();
}

</script>

<template>
  <Table :table-title="$t('OperationRateLimiting.Policies')">
    <template #toolbar-tools>
      <component
        v-access:code="[OperationRateLimitingManagementPermissions.Policies.Create]"
        :is="ButtonComponent"
        type="primary"
        @click="onCreate"
      >
        <PlusOutlined />
        {{ $t('OperationRateLimiting.Create') }}
      </component>
    </template>
    <template #isEnabled="{ row }">
      <Switch :checked="row.isEnabled" disabled size="small" />
    </template>
    <template #rules="{ row }">
      <span>{{ formatRules(row.rules) }}</span>
    </template>
  </Table>
  <OperationRateLimitingPolicyEditorModal ref="editor" @saved="onSaved" />
</template>

<style scoped></style>
