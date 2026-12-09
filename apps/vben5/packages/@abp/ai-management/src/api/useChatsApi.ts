import type { PagedResultDto } from '@abp/core';

import type {
  ReceivedMessageEvent,
  SendTextChatMessageDto,
  TextChatMessageDto,
  TextChatMessageGetListInput,
} from '../types/chats';

import { useRequest, useSseParser, useSseRequest } from '@abp/request';

export function useChatsApi() {
  const { cancel, request } = useRequest();
  const { requestSSE } = useSseRequest();

  /**
   * 发送消息
   * @param input 消息体
   * @param options 选项
   * @param options.onError 接收SSE错误回调
   * @param options.onMessage 接收SSE消息回调
   * @param options.onEnd SSE消息完成回调
   */
  function sendMessageApi(
    input: SendTextChatMessageDto,
    options?: {
      onEnd?: () => void;
      onError?: (message: string) => void;
      onMessage?: (event: ReceivedMessageEvent) => void;
    },
  ) {
    let ended = false;

    function finish() {
      if (ended) {
        return;
      }
      ended = true;
      options?.onEnd?.();
    }

    const parser = useSseParser(({ data, event }) => {
      switch (event) {
        case 'complete': {
          finish();
          break;
        }
        case 'error': {
          options?.onError?.(data);
          break;
        }
        default: {
          let text = data;

          // 兼容旧版 { "m": "..." } 格式
          if (text.startsWith('{')) {
            try {
              const parsed = JSON.parse(text) as { m?: string };
              if (typeof parsed.m === 'string') {
                if (parsed.m === 'FINISHED') {
                  finish();
                  break;
                }
                text = parsed.m;
              }
            } catch {
              // 非 JSON 内容按普通文本处理
            }
          }

          if (text) {
            options?.onMessage?.({ content: text });
          }
        }
      }
    });
    return requestSSE('/api/ai-management/chats', input, {
      headers: {
        'content-type': 'application/json',
      },
      onEnd() {
        parser.flush();
        finish();
      },
      onMessage: parser.feed,
    });
  }

  /**
   * 获取会话内容分页列表
   * @param input 查询过滤参数
   * @returns 会话内容分页列表
   */
  function getPagedListApi(
    input: TextChatMessageGetListInput,
  ): Promise<PagedResultDto<TextChatMessageDto>> {
    return request<PagedResultDto<TextChatMessageDto>>(
      '/api/ai-management/chats',
      {
        method: 'GET',
        params: input,
      },
    );
  }

  return {
    cancel,
    getPagedListApi,
    sendMessageApi,
  };
}
