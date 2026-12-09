import type { ListResultDto, PagedResultDto } from '@abp/core';

import type { TextChatMessageDto } from '../types/chats';
import type {
  ConversationCreateDto,
  ConversationDto,
  ConversationGetPagedListInput,
  ConversationTokenUsageDto,
  ConversationUpdateDto,
} from '../types/conversations';

import { useRequest } from '@abp/request';

export function useConversationsApi() {
  const { cancel, request } = useRequest();

  /**
   * 获取会话详情
   * @param id 会话id
   * @returns 会话详情
   */
  function getApi(id: string): Promise<ConversationDto> {
    return request<ConversationDto>(
      `/api/ai-management/chats/conversations/${id}`,
      {
        method: 'GET',
      },
    );
  }

  /**
   * 获取会话分页列表
   * @param input 查询过滤参数
   * @returns 会话分页列表
   */
  function getPagedListApi(
    input?: ConversationGetPagedListInput,
  ): Promise<PagedResultDto<ConversationDto>> {
    return request<PagedResultDto<ConversationDto>>(
      '/api/ai-management/chats/conversations',
      {
        method: 'GET',
        params: input,
      },
    );
  }

  /**
   * 获取会话内容列表
   * @param input 查询过滤参数
   * @returns 会话内容分页列表
   */
  function getChatMessagesApi(id: string): Promise<ListResultDto<TextChatMessageDto>> {
    return request<ListResultDto<TextChatMessageDto>>(
      `/api/ai-management/chats/conversations/${id}/chat-messages`,
      {
        method: 'GET',
      },
    );
  }

  /**
   * 获取会话Token用量
   * @param id 会话id
   * @returns 会话Token用量
   */
  function getTokenUsageApi(id: string): Promise<ConversationTokenUsageDto> {
    return request<ConversationTokenUsageDto>(
      `/api/ai-management/chats/conversations/${id}/token-usage`,
      {
        method: 'GET',
      },
    );
  }

  /**
   * 删除会话
   * @param id 会话id
   */
  function deleteApi(id: string): Promise<void> {
    return request(`/api/ai-management/chats/conversations/${id}`, {
      method: 'DELETE',
    });
  }

  /**
   * 新增会话
   * @param input 参数
   * @returns 会话详情
   */
  function createApi(input: ConversationCreateDto): Promise<ConversationDto> {
    return request<ConversationDto>(`/api/ai-management/chats/conversations`, {
      data: input,
      method: 'POST',
    });
  }

  /**
   * 编辑会话
   * @param id 会话id
   * @param input 参数
   * @returns 会话详情
   */
  function updateApi(
    id: string,
    input: ConversationUpdateDto,
  ): Promise<ConversationDto> {
    return request<ConversationDto>(`/api/ai-management/conversations/${id}`, {
      data: input,
      method: 'PUT',
    });
  }

  return {
    cancel,
    createApi,
    deleteApi,
    getApi,
    getChatMessagesApi,
    getTokenUsageApi,
    getPagedListApi,
    updateApi,
  };
}
