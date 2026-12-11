<script lang="ts" setup>
import type {
  AbpEditorFormSchema,
  AbpEditorModalFormOptions,
} from '@abp/components/crud/modal';

import type {
  CreateUpdateWorkdayCalendarDto,
  SpecialDateDto,
  WorkdayCalendarDto,
  WorkTimeRangeDto,
} from '../../types/workday-calendars';

import { $t } from '@vben/locales';

import { useAbpEditorModal } from '@abp/components/crud/modal';

import { useWorkdayCalendarsApi } from '../../api/useWorkdayCalendarsApi';
import { DayOfWeek } from '../../types/workday-calendars';
import SpecialDatesEditor from './SpecialDatesEditor.vue';
import WorkTimesEditor from './WorkTimesEditor.vue';

interface WorkdayCalendarFormValues {
  enableWorkTimeRestriction: boolean;
  isDefault: boolean;
  name: string;
  specialDates: SpecialDateDto[];
  workdays: DayOfWeek[];
  workTimes: WorkTimeRangeDto[];
}

interface WorkdayCalendarEditorDto extends WorkdayCalendarFormValues {
  id: string;
}

defineOptions({
  name: 'WorkdayCalendarEditorModal',
});

const emit = defineEmits<{
  (event: 'saved'): void;
}>();

const { createApi, getApi, updateApi } = useWorkdayCalendarsApi();

const workdayOptions = [
  { label: $t('CalendarManagement.Monday'), value: 1 },
  { label: $t('CalendarManagement.Tuesday'), value: 2 },
  { label: $t('CalendarManagement.Wednesday'), value: 3 },
  { label: $t('CalendarManagement.Thursday'), value: 4 },
  { label: $t('CalendarManagement.Friday'), value: 5 },
  { label: $t('CalendarManagement.Saturday'), value: 6 },
  { label: $t('CalendarManagement.Sunday'), value: 0 },
];

const formSchema: AbpEditorFormSchema<WorkdayCalendarFormValues>[] = [
  {
    component: 'Checkbox',
    controlClass: 'w-auto',
    fieldName: 'isDefault',
    label: $t('CalendarManagement.IsDefault'),
    tabKey: 'basic',
    renderComponentContent: () => {
      return {
        default: () => [$t('CalendarManagement.IsDefault')],
      };
    },
  },
  {
    component: 'Checkbox',
    controlClass: 'w-auto',
    fieldName: 'enableWorkTimeRestriction',
    label: $t('CalendarManagement.EnableWorkTimeRestriction'),
    tabKey: 'basic',
    renderComponentContent: () => {
      return {
        default: () => [$t('CalendarManagement.EnableWorkTimeRestriction')],
      };
    },
  },
  {
    component: 'Input',
    fieldName: 'name',
    label: $t('CalendarManagement.Name'),
    rules: 'required',
    tabKey: 'basic',
  },
  {
    component: 'Select',
    componentProps: {
      mode: 'multiple',
      options: workdayOptions,
      placeholder: $t('CalendarManagement.Workdays'),
    },
    fieldName: 'workdays',
    label: $t('CalendarManagement.Workdays'),
    rules: 'selectRequired',
    tabKey: 'basic',
  },
  {
    component: WorkTimesEditor,
    fieldName: 'workTimes',
    label: '',
    labelWidth: 0,
    tabKey: 'workTimes',
  },
  {
    component: SpecialDatesEditor,
    fieldName: 'specialDates',
    label: '',
    labelWidth: 0,
    tabKey: 'specialDates',
  },
];

const formOptions: AbpEditorModalFormOptions<WorkdayCalendarFormValues> = {
  commonConfig: {
    colon: true,
    controlClass: 'w-full',
    labelWidth: 150,
  },
  schema: formSchema,
  tabs: [
    { key: 'basic', title: $t('CalendarManagement.BasicInfo') },
    { key: 'workTimes', title: $t('CalendarManagement.WorkTimes') },
    { key: 'specialDates', title: $t('CalendarManagement.SpecialDates') },
  ],
};

function toEditorDto(dto: WorkdayCalendarDto): WorkdayCalendarEditorDto {
  return {
    enableWorkTimeRestriction: dto.enableWorkTimeRestriction,
    id: dto.id,
    isDefault: dto.isDefault,
    name: dto.name,
    specialDates: dto.specialDates ?? [],
    workdays: dto.workdays ?? [],
    workTimes: dto.workTimes ?? [],
  };
}

function toPayload(
  values: WorkdayCalendarFormValues,
): CreateUpdateWorkdayCalendarDto {
  return {
    enableWorkTimeRestriction: values.enableWorkTimeRestriction,
    isDefault: values.isDefault,
    name: values.name,
    specialDates: values.specialDates,
    workdays: values.workdays ?? [],
    workTimes: values.workTimes,
  };
}

async function getEditorDto(id: string): Promise<WorkdayCalendarEditorDto> {
  return toEditorDto(await getApi(id));
}

const [Modal, modalApi] = useAbpEditorModal<
  WorkdayCalendarEditorDto,
  WorkdayCalendarFormValues
>({
  create: async (values) => await createApi(toPayload(values)),
  defaultValues: () => {
    return {
      enableWorkTimeRestriction: true,
      isDefault: false,
      name: '',
      specialDates: [],
      workdays: [
        DayOfWeek.Monday,
        DayOfWeek.Tuesday,
        DayOfWeek.Wednesday,
        DayOfWeek.Thursday,
        DayOfWeek.Friday,
        DayOfWeek.Saturday,
        DayOfWeek.Sunday
      ],
      workTimes: [
        { endTime: '00:00:00', startTime: '23:59:59' },
      ],
    };
  },
  formOptions,
  get: getEditorDto,
  idKey: (dto) => dto.id,
  modalOptions: {
    class: 'w-[760px]',
  },
  refresh: () => {
    emit('saved');
  },
  titleKey: (dto) => dto.name,
  update: async (id, values) => await updateApi(id, toPayload(values)),
});

defineExpose({
  create: () => modalApi.create(),
  update: (dto: WorkdayCalendarDto) => modalApi.update(dto.id),
});
</script>

<template>
  <Modal />
</template>
