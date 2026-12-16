import type { PagedResultDto } from '@abp/core';

import type {
  CreateUpdateOperationRateLimitingPolicyDto,
  GetOperationRateLimitingPoliciesInput,
  OperationRateLimitingPolicyDto,
} from '../types/policies';

import { useRequest } from '@abp/request';

const BASE_URL = '/api/operation-rate-limiting/policies';

export function useOperationRateLimitingPoliciesApi() {
  const { cancel, request } = useRequest();

  function createApi(
    input: CreateUpdateOperationRateLimitingPolicyDto,
  ): Promise<OperationRateLimitingPolicyDto> {
    return request<OperationRateLimitingPolicyDto>(BASE_URL, {
      data: input,
      method: 'POST',
    });
  }

  function deleteApi(id: string): Promise<void> {
    return request(`${BASE_URL}/${id}`, {
      method: 'DELETE',
    });
  }

  function getApi(id: string): Promise<OperationRateLimitingPolicyDto> {
    return request<OperationRateLimitingPolicyDto>(`${BASE_URL}/${id}`, {
      method: 'GET',
    });
  }

  function getPagedListApi(
    input?: GetOperationRateLimitingPoliciesInput,
  ): Promise<PagedResultDto<OperationRateLimitingPolicyDto>> {
    return request<PagedResultDto<OperationRateLimitingPolicyDto>>(BASE_URL, {
      method: 'GET',
      params: input,
    });
  }

  function updateApi(
    id: string,
    input: CreateUpdateOperationRateLimitingPolicyDto,
  ): Promise<OperationRateLimitingPolicyDto> {
    return request<OperationRateLimitingPolicyDto>(`${BASE_URL}/${id}`, {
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
