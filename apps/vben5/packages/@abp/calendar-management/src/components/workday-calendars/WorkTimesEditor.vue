<script lang="ts" setup>
import type { VxeGridPropTypes } from '@vben/plugins/vxe-table';

import type { WorkTimeRangeDto } from '../../types/workday-calendars';

import { ref, watch } from 'vue';

import { createIconifyIcon } from '@vben/icons';
import { $t } from '@vben/locales';
import { useVbenVxeGrid } from '@vben/plugins/vxe-table';

import { Button, Popconfirm, TimePicker } from 'ant-design-vue';

const props = defineProps<{
  disabled?: boolean;
}>();

const modelValue = defineModel<WorkTimeRangeDto[]>({ default: () => [] });

const PlusOutlined = createIconifyIcon('ant-design:plus-outlined');

const addStartTime = ref('09:00:00');
const addEndTime = ref('18:00:00');
const editStartTime = ref('09:00:00');
const editEndTime = ref('18:00:00');

const columns: VxeGridPropTypes.Columns<WorkTimeRangeDto> = [
  {
    field: 'startTime',
    title: $t('CalendarManagement.StartTime'),
  },
  {
    field: 'endTime',
    title: $t('CalendarManagement.EndTime'),
  },
  {
    align: 'center',
    slots: { default: 'action' },
    title: $t('AbpUi.Actions'),
    width: 180,
  },
];

const [Grid, gridApi] = useVbenVxeGrid<WorkTimeRangeDto>({
  gridOptions: {
    border: true,
    columns,
    data: modelValue.value,
    size: 'small',
  },
});

watch(
  modelValue,
  (workTimes) => {
    gridApi.setGridOptions({ data: workTimes });
  },
  { deep: true },
);

function normalizeTime(value: string): string {
  const trimmed = value.trim().split('.')[0] ?? '';
  const [hour = '', minute = '', second = ''] = trimmed.split(':');
  return `${hour.padStart(2, '0')}:${minute.padStart(2, '0')}:${(second || '00').padStart(2, '0')}`;
}

function toTimeRange(
  startTime: string,
  endTime: string,
): undefined | WorkTimeRangeDto {
  if (!startTime || !endTime) {
    return undefined;
  }

  const start = normalizeTime(startTime);
  const end = normalizeTime(endTime);
  if (start >= end) {
    return undefined;
  }

  return { endTime: end, startTime: start };
}

function deduplicate(workTimes: WorkTimeRangeDto[]): WorkTimeRangeDto[] {
  const result = new Map<string, WorkTimeRangeDto>();
  for (const workTime of workTimes) {
    result.set(`${workTime.startTime}-${workTime.endTime}`, workTime);
  }
  return [...result.values()];
}

function onAdd() {
  const workTime = toTimeRange(addStartTime.value, addEndTime.value);
  if (!workTime) {
    return;
  }

  modelValue.value = deduplicate([...modelValue.value, workTime]);
}

function startEdit(index: number) {
  const workTime = modelValue.value[index];
  if (!workTime) {
    return;
  }

  editStartTime.value = (workTime.startTime ?? '').split('.')[0] ?? '';
  editEndTime.value = (workTime.endTime ?? '').split('.')[0] ?? '';
}

function onUpdate(index: number) {
  const workTime = toTimeRange(editStartTime.value, editEndTime.value);
  if (!workTime) {
    return;
  }

  const workTimes = [...modelValue.value];
  workTimes[index] = workTime;
  modelValue.value = deduplicate(workTimes);
}

function onDelete(index: number) {
  modelValue.value = modelValue.value.filter(
    (_, itemIndex) => itemIndex !== index,
  );
}
</script>

<template>
  <div class="w-full">
    <div class="mb-2 flex justify-end">
      <Popconfirm
        :title="$t('CalendarManagement.AddWorkTime')"
        @confirm="onAdd"
      >
        <template #description>
          <div class="flex items-center gap-1">
            <TimePicker
              v-model:value="addStartTime"
              :disabled="props.disabled"
              format="HH:mm:ss"
              value-format="HH:mm:ss"
            />
            <span>-</span>
            <TimePicker
              v-model:value="addEndTime"
              :disabled="props.disabled"
              format="HH:mm:ss"
              value-format="HH:mm:ss"
            />
          </div>
        </template>
        <Button :disabled="props.disabled" type="primary">
          <PlusOutlined />
          {{ $t('CalendarManagement.Create') }}
        </Button>
      </Popconfirm>
    </div>
    <Grid>
      <template #action="{ $rowIndex }">
        <div class="flex justify-center gap-1">
          <Popconfirm
            :title="$t('CalendarManagement.Edit')"
            @confirm="onUpdate($rowIndex)"
          >
            <template #description>
              <div class="flex items-center gap-1">
                <TimePicker
                  v-model:value="editStartTime"
                  :disabled="props.disabled"
                  format="HH:mm:ss"
                  value-format="HH:mm:ss"
                />
                <span>-</span>
                <TimePicker
                  v-model:value="editEndTime"
                  :disabled="props.disabled"
                  format="HH:mm:ss"
                  value-format="HH:mm:ss"
                />
              </div>
            </template>
            <Button
              :disabled="props.disabled"
              size="small"
              type="link"
              @click="startEdit($rowIndex)"
            >
              {{ $t('CalendarManagement.Edit') }}
            </Button>
          </Popconfirm>
          <Popconfirm
            :title="$t('AbpUi.AreYouSure')"
            @confirm="onDelete($rowIndex)"
          >
            <Button :disabled="props.disabled" danger size="small" type="link">
              {{ $t('CalendarManagement.Delete') }}
            </Button>
          </Popconfirm>
        </div>
      </template>
    </Grid>
  </div>
</template>
