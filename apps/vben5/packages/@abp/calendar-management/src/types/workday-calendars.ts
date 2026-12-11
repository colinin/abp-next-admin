import type {
  AuditedEntityDto,
  PagedAndSortedResultRequestDto,
} from '@abp/core';

enum DayOfWeek {
  Sunday = 0,
  Monday = 1,
  Tuesday = 2,
  Wednesday = 3,
  Thursday = 4,
  Friday = 5,
  Saturday = 6,
}

enum SpecialDateType {
  Holiday = 0,
  SpecialWorkday = 1,
  CustomHoliday = 2,
}

interface WorkTimeRangeDto {
  endTime: string;
  startTime: string;
}

interface SpecialDateDto {
  date: string;
  description?: string;
  type: SpecialDateType;
}

interface WorkdayCalendarDto extends AuditedEntityDto<string> {
  enableWorkTimeRestriction: boolean;
  isDefault: boolean;
  name: string;
  specialDates: SpecialDateDto[];
  workdays: DayOfWeek[];
  workTimes: WorkTimeRangeDto[];
}

interface CreateUpdateWorkdayCalendarDto {
  enableWorkTimeRestriction: boolean;
  isDefault: boolean;
  name: string;
  specialDates: SpecialDateDto[];
  workdays: DayOfWeek[];
  workTimes: WorkTimeRangeDto[];
}

interface GetWorkdayCalendarsInput extends PagedAndSortedResultRequestDto {
  filter?: string;
  isDefault?: boolean;
}

export { DayOfWeek, SpecialDateType };

export type {
  CreateUpdateWorkdayCalendarDto,
  GetWorkdayCalendarsInput,
  SpecialDateDto,
  WorkdayCalendarDto,
  WorkTimeRangeDto,
};
