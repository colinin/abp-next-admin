import type { ListResultDto, PagedResultDto } from '@abp/core';

import type {
  CreateProjectDto,
  GetProjectPagedListInput,
  ProjectBuildLogDto,
  ProjectBuildResultDto,
  ProjectDto,
  ProjectItemDto,
  UpdateProjectDto,
} from '../types/projects';

import { useRequest } from '@abp/request';

export function useProjectsApi() {
  const { cancel, request } = useRequest();

  function buildApi(id: string): Promise<ProjectBuildResultDto> {
    return request<ProjectBuildResultDto>(
      `/api/project-management/projects/${id}/build`,
      {
        method: 'POST',
        // 构建过程需要调用 dotnet new, 可能耗时较长
        timeout: 300_000,
      },
    );
  }

  function createApi(input: CreateProjectDto): Promise<ProjectDto> {
    return request<ProjectDto>('/api/project-management/projects', {
      data: input,
      method: 'POST',
    });
  }

  function deleteApi(id: string): Promise<void> {
    return request(`/api/project-management/projects/${id}`, {
      method: 'DELETE',
    });
  }

  function downloadApi(id: string): Promise<Blob> {
    return request<Blob>(`/api/project-management/projects/${id}/download`, {
      method: 'GET',
      responseType: 'blob',
      // 项目产物压缩包可能较大
      timeout: 120_000,
    });
  }

  function getApi(id: string): Promise<ProjectDto> {
    return request<ProjectDto>(`/api/project-management/projects/${id}`, {
      method: 'GET',
    });
  }

  function getBuildLogsApi(
    id: string,
  ): Promise<ListResultDto<ProjectBuildLogDto>> {
    return request<ListResultDto<ProjectBuildLogDto>>(
      `/api/project-management/projects/${id}/logs`,
      {
        method: 'GET',
      },
    );
  }

  function getItemsApi(id: string): Promise<ListResultDto<ProjectItemDto>> {
    return request<ListResultDto<ProjectItemDto>>(
      `/api/project-management/projects/${id}/items`,
      {
        method: 'GET',
      },
    );
  }

  function getPagedListApi(
    input?: GetProjectPagedListInput,
  ): Promise<PagedResultDto<ProjectDto>> {
    return request<PagedResultDto<ProjectDto>>(
      '/api/project-management/projects',
      {
        method: 'GET',
        params: input,
      },
    );
  }

  function updateApi(id: string, input: UpdateProjectDto): Promise<ProjectDto> {
    return request<ProjectDto>(`/api/project-management/projects/${id}`, {
      data: input,
      method: 'PUT',
    });
  }

  return {
    buildApi,
    cancel,
    createApi,
    deleteApi,
    downloadApi,
    getApi,
    getBuildLogsApi,
    getItemsApi,
    getPagedListApi,
    updateApi,
  };
}
