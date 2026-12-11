import type { PagedResultDto } from '@abp/core';

import type {
  CreateUpdateWorkdayCalendarDto,
  GetWorkdayCalendarsInput,
  WorkdayCalendarDto,
} from '../types/workday-calendars';

import { useRequest } from '@abp/request';

const BASE_URL = '/api/calendar-management/workday-calendars';

export function useWorkdayCalendarsApi() {
  const { cancel, request } = useRequest();

  function createApi(
    input: CreateUpdateWorkdayCalendarDto,
  ): Promise<WorkdayCalendarDto> {
    return request<WorkdayCalendarDto>(BASE_URL, {
      data: input,
      method: 'POST',
    });
  }

  function deleteApi(id: string): Promise<void> {
    return request(`${BASE_URL}/${id}`, {
      method: 'DELETE',
    });
  }

  function getApi(id: string): Promise<WorkdayCalendarDto> {
    return request<WorkdayCalendarDto>(`${BASE_URL}/${id}`, {
      method: 'GET',
    });
  }

  function getPagedListApi(
    input?: GetWorkdayCalendarsInput,
  ): Promise<PagedResultDto<WorkdayCalendarDto>> {
    return request<PagedResultDto<WorkdayCalendarDto>>(BASE_URL, {
      method: 'GET',
      params: input,
    });
  }

  function updateApi(
    id: string,
    input: CreateUpdateWorkdayCalendarDto,
  ): Promise<WorkdayCalendarDto> {
    return request<WorkdayCalendarDto>(`${BASE_URL}/${id}`, {
      data: input,
      method: 'PUT',
    });
  }

  return {
    cancel,
    createApi,
    deleteApi,
    getApi,
    getPagedListApi,
    updateApi,
  };
}
