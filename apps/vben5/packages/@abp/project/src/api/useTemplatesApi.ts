import type { PagedResultDto } from '@abp/core';

import type {
  CreateUpdateTemplateDto,
  GetTemplatePagedListInput,
  TemplateDto,
} from '../types/templates';

import { useRequest } from '@abp/request';

export function useTemplatesApi() {
  const { cancel, request } = useRequest();

  function createApi(input: CreateUpdateTemplateDto): Promise<TemplateDto> {
    return request<TemplateDto>('/api/project-management/templates', {
      data: input,
      method: 'POST',
    });
  }

  function deleteApi(id: string): Promise<void> {
    return request(`/api/project-management/templates/${id}`, {
      method: 'DELETE',
    });
  }

  function getApi(id: string): Promise<TemplateDto> {
    return request<TemplateDto>(`/api/project-management/templates/${id}`, {
      method: 'GET',
    });
  }

  function getPagedListApi(
    input?: GetTemplatePagedListInput,
  ): Promise<PagedResultDto<TemplateDto>> {
    return request<PagedResultDto<TemplateDto>>(
      '/api/project-management/templates',
      {
        method: 'GET',
        params: input,
      },
    );
  }

  function updateApi(
    id: string,
    input: CreateUpdateTemplateDto,
  ): Promise<TemplateDto> {
    return request<TemplateDto>(`/api/project-management/templates/${id}`, {
      data: input,
      method: 'PUT',
    });
  }

  function uploadPackageApi(id: string, file: File): Promise<TemplateDto> {
    const data = new FormData();
    data.append('file', file);

    return request<TemplateDto>(
      `/api/project-management/templates/${id}/package`,
      {
        data,
        method: 'POST',
        timeout: 120_000,
      },
    );
  }

  return {
    cancel,
    createApi,
    deleteApi,
    getApi,
    getPagedListApi,
    updateApi,
    uploadPackageApi,
  };
}
