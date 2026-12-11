<script lang="ts" setup>
import type { VxeGridPropTypes } from '@vben/plugins/vxe-table';

import type { SpecialDateDto } from '../../types/workday-calendars';

import { ref, watch } from 'vue';

import { createIconifyIcon } from '@vben/icons';
import { $t } from '@vben/locales';
import { useVbenVxeGrid } from '@vben/plugins/vxe-table';

import { Button, DatePicker, Input, Popconfirm, Select } from 'ant-design-vue';

import { SpecialDateType } from '../../types/workday-calendars';

const props = defineProps<{
  disabled?: boolean;
}>();

const modelValue = defineModel<SpecialDateDto[]>({ default: () => [] });

const PlusOutlined = createIconifyIcon('ant-design:plus-outlined');

const addDate = ref<string>();
const addType = ref<SpecialDateType>(SpecialDateType.Holiday);
const addDescription = ref('');
const editDate = ref<string>();
const editType = ref<SpecialDateType>(SpecialDateType.Holiday);
const editDescription = ref('');

const typeOptions = [
  { label: $t('CalendarManagement.Holiday'), value: SpecialDateType.Holiday },
  {
    label: $t('CalendarManagement.SpecialWorkday'),
    value: SpecialDateType.SpecialWorkday,
  },
  {
    label: $t('CalendarManagement.CustomHoliday'),
    value: SpecialDateType.CustomHoliday,
  },
];

const columns: VxeGridPropTypes.Columns<SpecialDateDto> = [
  {
    field: 'date',
    title: $t('CalendarManagement.Date'),
  },
  {
    field: 'type',
    slots: { default: 'type' },
    title: $t('CalendarManagement.Type'),
  },
  {
    field: 'description',
    minWidth: 160,
    title: $t('CalendarManagement.Description'),
  },
  {
    align: 'center',
    slots: { default: 'action' },
    title: $t('AbpUi.Actions'),
    width: 180,
  },
];

const [Grid, gridApi] = useVbenVxeGrid<SpecialDateDto>({
  gridOptions: {
    border: true,
    columns,
    data: modelValue.value,
    size: 'small',
  },
});

watch(
  modelValue,
  (specialDates) => {
    gridApi.setGridOptions({ data: specialDates });
  },
  { deep: true },
);

function formatType(type: SpecialDateType): string {
  const typeName = SpecialDateType[type] ?? String(type);
  return $t(`CalendarManagement.${typeName}`);
}

function toSpecialDate(
  date: string | undefined,
  type: SpecialDateType,
  description: string,
): SpecialDateDto | undefined {
  if (!date) {
    return undefined;
  }

  return {
    date,
    description: description.trim() || undefined,
    type,
  };
}

function deduplicate(specialDates: SpecialDateDto[]): SpecialDateDto[] {
  const result = new Map<string, SpecialDateDto>();
  for (const specialDate of specialDates) {
    result.set(specialDate.date, specialDate);
  }
  return [...result.values()];
}

function onAdd() {
  const specialDate = toSpecialDate(
    addDate.value,
    addType.value,
    addDescription.value,
  );
  if (!specialDate) {
    return;
  }

  modelValue.value = deduplicate([...modelValue.value, specialDate]);
}

function startEdit(index: number) {
  const specialDate = modelValue.value[index];
  if (!specialDate) {
    return;
  }

  editDate.value = specialDate.date;
  editType.value = specialDate.type;
  editDescription.value = specialDate.description ?? '';
}

function onUpdate(index: number) {
  const specialDate = toSpecialDate(
    editDate.value,
    editType.value,
    editDescription.value,
  );
  if (!specialDate) {
    return;
  }

  const specialDates = [...modelValue.value];
  specialDates[index] = specialDate;
  modelValue.value = deduplicate(specialDates);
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
        :title="$t('CalendarManagement.AddSpecialDate')"
        @confirm="onAdd"
      >
        <template #description>
          <div class="flex w-[260px] flex-col gap-2">
            <DatePicker
              v-model:value="addDate"
              :disabled="props.disabled"
              value-format="YYYY-MM-DD"
            />
            <Select
              v-model:value="addType"
              :disabled="props.disabled"
              :options="typeOptions"
            />
            <Input
              v-model:value="addDescription"
              :disabled="props.disabled"
              :placeholder="$t('CalendarManagement.Description')"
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
      <template #type="{ row }">
        {{ formatType(row.type) }}
      </template>
      <template #action="{ $rowIndex }">
        <div class="flex justify-center gap-1">
          <Popconfirm
            :title="$t('CalendarManagement.Edit')"
            @confirm="onUpdate($rowIndex)"
          >
            <template #description>
              <div class="flex w-[260px] flex-col gap-2">
                <DatePicker
                  v-model:value="editDate"
                  :disabled="props.disabled"
                  value-format="YYYY-MM-DD"
                />
                <Select
                  v-model:value="editType"
                  :disabled="props.disabled"
                  :options="typeOptions"
                />
                <Input
                  v-model:value="editDescription"
                  :disabled="props.disabled"
                  :placeholder="$t('CalendarManagement.Description')"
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
