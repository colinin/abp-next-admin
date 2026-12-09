import type { ListResultDto, PagedResultDto } from '@abp/core';

import type {
  CreateProjectDto,
  GetProjectPagedListInput,
  ProjectBuildInputDto,
  ProjectBuildLogDto,
  ProjectDto,
  ProjectItemDto,
  ProjectViewGenerateDto,
  UpdateProjectDto,
} from '../types/projects';

import { useRequest, useSseParser, useSseRequest } from '@abp/request';

export function useProjectsApi() {
  const { cancel, request } = useRequest();
  const { requestSSE } = useSseRequest();

  function createParser(
    onMessage: (message: string) => void,
    onComplete?: (data: string) => void,
  ) {
    return useSseParser(({ data, event }) => {
      if (event === 'complete') {
        onComplete?.(data);
      } else if (event === 'error') {
        onMessage(data);
        onComplete?.('error');
      } else {
        onMessage(data);
      }
    });
  }
  /**
   * 通过 SSE 实时获取项目构建输出
   */
  async function buildApi(
    id: string,
    input: ProjectBuildInputDto,
    onMessage: (message: string) => void,
    onComplete?: (status: string) => void,
    signal?: AbortSignal,
  ): Promise<void> {
    const parser = createParser(onMessage, onComplete);

    await requestSSE(`/api/project-management/projects/${id}/build`, input, {
      headers: {
        'content-type': 'application/json',
      },
      onEnd() {
        parser.flush();
      },
      onMessage: parser.feed,
      signal,
    });
  }

  /**
   * 通过 SSE 实时获取前端代码生成输出
   */
  async function generateViewApi(
    id: string,
    input: ProjectViewGenerateDto,
    onMessage: (message: string) => void,
    onComplete?: (data: string) => void,
    signal?: AbortSignal,
  ): Promise<void> {
    const parser = createParser(onMessage, onComplete);

    await requestSSE(
      `/api/project-management/projects/${id}/generate-view`,
      input,
      {
        headers: {
          'content-type': 'application/json',
        },
        onEnd() {
          parser.flush();
        },
        onMessage: parser.feed,
        signal,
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
    generateViewApi,
    getApi,
    getBuildLogsApi,
    getItemsApi,
    getPagedListApi,
    updateApi,
  };
}
