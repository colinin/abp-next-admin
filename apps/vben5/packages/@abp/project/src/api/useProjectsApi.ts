import type { ListResultDto, PagedResultDto } from '@abp/core';

import type {
  CreateProjectDto,
  GetProjectPagedListInput,
  ProjectBuildLogDto,
  ProjectDto,
  ProjectItemDto,
  ProjectViewGenerateDto,
  ProjectViewGenerateResultDto,
  UpdateProjectDto,
} from '../types/projects';

import { useAppConfig } from '@vben/hooks';
import { useAccessStore } from '@vben/stores';

import { useAbpStore } from '@abp/core';
import { useRequest } from '@abp/request';

export function useProjectsApi() {
  const { cancel, request } = useRequest();

  /**
   * 通过 SSE 实时获取项目构建输出
   */
  async function buildApi(
    id: string,
    onMessage: (message: string) => void,
    onComplete?: (status: string) => void,
    signal?: AbortSignal,
  ): Promise<void> {
    const { apiURL } = useAppConfig(import.meta.env, import.meta.env.PROD);
    const baseURL = apiURL.endsWith('/') ? apiURL.slice(0, -1) : apiURL;

    const accessStore = useAccessStore();
    const abpStore = useAbpStore();

    const headers: Record<string, string> = {
      Accept: 'text/event-stream',
    };

    if (accessStore.accessToken) {
      headers.Authorization = accessStore.accessToken.startsWith('Bearer ')
        ? accessStore.accessToken
        : `Bearer ${accessStore.accessToken}`;
    }
    if (abpStore.tenantId) {
      headers.__tenant = abpStore.tenantId;
    }

    const response = await fetch(
      `${baseURL}/api/project-management/projects/${id}/build`,
      {
        headers,
        method: 'POST',
        signal,
      },
    );

    if (!response.ok) {
      throw new Error(await response.text());
    }

    const reader = response.body?.getReader();
    if (!reader) {
      return;
    }

    const decoder = new TextDecoder();
    let buffer = '';

    try {
      for (;;) {
        const { done, value } = await reader.read();
        if (done) {
          break;
        }

        buffer += decoder.decode(value, { stream: true });

        const events = buffer.split('\n\n');
        buffer = events.pop() ?? '';

        for (const event of events) {
          let eventName = 'message';
          for (const line of event.split('\n')) {
            if (line.startsWith('event:')) {
              eventName = line.slice(6).trim();
            } else if (line.startsWith('data:')) {
              const data = line.slice(5).trimStart();
              if (eventName === 'complete') {
                onComplete?.(data);
              } else {
                onMessage(data);
              }
            }
          }
        }
      }
    } finally {
      reader.releaseLock();
    }
  }

  function generateViewApi(
    id: string,
    input: ProjectViewGenerateDto,
  ): Promise<ProjectViewGenerateResultDto> {
    return request<ProjectViewGenerateResultDto>(
      `/api/project-management/projects/${id}/generate-view`,
      {
        data: input,
        method: 'POST',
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
    generateViewApi,
    getApi,
    getBuildLogsApi,
    getItemsApi,
    getPagedListApi,
    updateApi,
  };
}
