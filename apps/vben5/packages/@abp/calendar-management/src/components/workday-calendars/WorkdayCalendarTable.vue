<script lang="ts" setup>
import type { VxeGridPropTypes } from '@abp/ui';

import type { VbenFormProps } from '@vben/common-ui';

import type { DayOfWeek, WorkdayCalendarDto } from '../../types/workday-calendars';

import { computed, reactive, useTemplateRef } from 'vue';

import { globalShareState } from '@vben/common-ui';
import { createIconifyIcon } from '@vben/icons';
import { $t } from '@vben/locales';

import { useAbpDataTable } from '@abp/components/crud/table';
import { Switch } from 'ant-design-vue';

import { useWorkdayCalendarsApi } from '../../api/useWorkdayCalendarsApi';
import { CalendarManagementPermissions } from '../../constants/permissions';
import WorkdayCalendarEditorModal from './WorkdayCalendarEditorModal.vue';

defineOptions({
  name: 'WorkdayCalendarTable',
});

interface WorkdayCalendarEditorApi {
  create: () => Promise<void>;
  update: (dto: WorkdayCalendarDto) => Promise<void>;
}

const PlusOutlined = createIconifyIcon('ant-design:plus-outlined');
const ButtonComponent = computed(
  () => globalShareState.getComponents()?.Button,
);

const editorRef = useTemplateRef<WorkdayCalendarEditorApi>('editor');
const { deleteApi, getPagedListApi } = useWorkdayCalendarsApi();

const workdayNames = [
  'Sunday',
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
];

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

const columns = reactive<VxeGridPropTypes.Columns<WorkdayCalendarDto>>([
  {
    align: 'left',
    field: 'name',
    minWidth: 160,
    sortable: true,
    title: $t('CalendarManagement.Name'),
  },
  {
    align: 'left',
    field: 'workdays',
    minWidth: 220,
    slots: { default: 'workdays' },
    title: $t('CalendarManagement.Workdays'),
  },
  {
    align: 'left',
    field: 'workTimes',
    minWidth: 260,
    showOverflow: 'tooltip',
    slots: { default: 'workTimes' },
    title: $t('CalendarManagement.WorkTimes'),
  },
  {
    align: 'center',
    field: 'isDefault',
    slots: { default: 'isDefault' },
    title: $t('CalendarManagement.IsDefault'),
    width: 120,
  },
  {
    align: 'center',
    field: 'enableWorkTimeRestriction',
    slots: { default: 'enableWorkTimeRestriction' },
    title: $t('CalendarManagement.EnableWorkTimeRestriction'),
    width: 180,
  },
]);

const [Table, tableApi] = useAbpDataTable<WorkdayCalendarDto>({
  actionColumn: {
    title: $t('AbpUi.Actions'),
    width: 180,
  },
  delete: (dto) => deleteApi(dto.id),
  deleteAuth: CalendarManagementPermissions.Calendars.Delete,
  deleteWarnMessage: (row) =>
    $t('AbpUi.ItemWillBeDeletedMessageWithFormat', [row.name]),
  edit: (row) => editorRef.value?.update(row),
  editAuth: CalendarManagementPermissions.Calendars.Update,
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

function formatWorkdays(workdays?: DayOfWeek[]): string {
  return (workdays ?? [])
    .map((workday) =>
      $t(`CalendarManagement.${workdayNames[workday] ?? 'Sunday'}`),
    )
    .join(', ');
}

function formatWorkTimes(workTimes?: WorkdayCalendarDto['workTimes']): string {
  return (workTimes ?? [])
    .map((workTime) => {
      const startTime = (workTime.startTime ?? '').split('.')[0] ?? '';
      const endTime = (workTime.endTime ?? '').split('.')[0] ?? '';
      return `${startTime}-${endTime}`;
    })
    .join(';');
}

function onCreate() {
  void editorRef.value?.create();
}

async function onSaved() {
  await tableApi.refresh();
}
</script>

<template>
  <Table :table-title="$t('CalendarManagement.Calendars')">
    <template #toolbar-tools>
      <component
        v-access:code="[CalendarManagementPermissions.Calendars.Create]"
        :is="ButtonComponent"
        type="primary"
        @click="onCreate"
      >
        <PlusOutlined />
        {{ $t('CalendarManagement.Create') }}
      </component>
    </template>
    <template #workdays="{ row }">
      {{ formatWorkdays(row.workdays) }}
    </template>
    <template #workTimes="{ row }">
      {{ formatWorkTimes(row.workTimes) }}
    </template>
    <template #isDefault="{ row }">
      <Switch :checked="row.isDefault" disabled size="small" />
    </template>
    <template #enableWorkTimeRestriction="{ row }">
      <Switch :checked="row.enableWorkTimeRestriction" disabled size="small" />
    </template>
  </Table>
  <WorkdayCalendarEditorModal ref="editor" @saved="onSaved" />
</template>

<style scoped></style>
