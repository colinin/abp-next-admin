import type { ListResultDto } from '@abp/core';

import type { UserSubscreNotification } from '../types/subscribes';

import { useRequest } from '@abp/request';

export function useMySubscribesApi() {
  const { cancel, request } = useRequest();

  /**
   * 获取我的所有订阅通知
   * @returns 订阅通知列表
   */
  function getMySubscribesApi(): Promise<
    ListResultDto<UserSubscreNotification>
  > {
    return request<ListResultDto<UserSubscreNotification>>(
      '/api/notifications/my-subscribes/all',
      {
        method: 'GET',
      },
    );
  }

  /**
   * 订阅通知
   * @param name 通知名称
   * @param provider 通知提供者, 为空表示订阅所有通知提供者
   */
  function subscribeApi(name: string, provider?: string): Promise<void> {
    return request('/api/notifications/my-subscribes', {
      data: {
        name,
        provider,
      },
      method: 'POST',
    });
  }

  /**
   * 取消订阅通知
   * @param name 通知名称
   * @param provider 通知提供者, 为空表示取消该通知的所有订阅
   */
  function unSubscribeApi(name: string, provider?: string): Promise<void> {
    const query = new URLSearchParams({ name });
    if (provider) {
      query.set('provider', provider);
    }
    return request(`/api/notifications/my-subscribes?${query.toString()}`, {
      method: 'DELETE',
    });
  }

  return {
    cancel,
    getMySubscribesApi,
    subscribeApi,
    unSubscribeApi,
  };
}
