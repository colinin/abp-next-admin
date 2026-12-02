import type { PagedResultDto } from '@abp/core';

import type {
  __Entity__Dto,
  CreateUpdate__Entity__Dto,
  Get__Entity__PagedListInput,
} from '../types/__entities__';

import { useRequest } from '@abp/request';

export function use__Entities__Api() {
  const { cancel, request } = useRequest();

  function createApi(input: CreateUpdate__Entity__Dto): Promise<__Entity__Dto> {
    return request<__Entity__Dto>('/api/__module__/__entities__', {
      data: input,
      method: 'POST',
    });
  }

  function deleteApi(id: string): Promise<void> {
    return request(`/api/__module__/__entities__/${id}`, {
      method: 'DELETE',
    });
  }

  function getApi(id: string): Promise<__Entity__Dto> {
    return request<__Entity__Dto>(`/api/__module__/__entities__/${id}`, {
      method: 'GET',
    });
  }

  function getPagedListApi(
    input?: Get__Entity__PagedListInput,
  ): Promise<PagedResultDto<__Entity__Dto>> {
    return request<PagedResultDto<__Entity__Dto>>('/api/__module__/__entities__', {
      method: 'GET',
      params: input,
    });
  }

  function updateApi(id: string, input: CreateUpdate__Entity__Dto): Promise<__Entity__Dto> {
    return request<__Entity__Dto>(`/api/__module__/__entities__/${id}`, {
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
