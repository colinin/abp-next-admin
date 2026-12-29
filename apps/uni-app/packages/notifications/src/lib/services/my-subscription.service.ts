import type { AbpHttp } from '@abp/core'
import { ABP_HTTP, inject, injectable } from '@abp/core'
import { ABP_NOTIFICATIONS_REMOTE_SERVICE_NAME } from '../constants'
import type {
  AbpListResultDto,
  AbpPagedResultDto,
  AbpSubscriptionsGetByNameDto,
  AbpSubscriptionsGetByPagedDto,
  AbpUserSubscreNotificationDto,
  AbpUserSubscriptionsResult,
} from '../models'

/** 当前用户通知订阅 HTTP 代理，对应 MySubscriptionController。 */
@injectable()
export class AbpMySubscriptionService {
  public constructor(@inject(ABP_HTTP) private readonly http: AbpHttp) {}

  public getAllList(): Promise<AbpListResultDto<AbpUserSubscreNotificationDto>> {
    return this.http.get<AbpListResultDto<AbpUserSubscreNotificationDto>>(
      '/api/notifications/my-subscribes/all',
      { apiName: ABP_NOTIFICATIONS_REMOTE_SERVICE_NAME },
    )
  }

  public getList(
    input: AbpSubscriptionsGetByPagedDto = {},
  ): Promise<AbpPagedResultDto<AbpUserSubscreNotificationDto>> {
    return this.http.get<AbpPagedResultDto<AbpUserSubscreNotificationDto>>(
      '/api/notifications/my-subscribes',
      {
        apiName: ABP_NOTIFICATIONS_REMOTE_SERVICE_NAME,
        params: { ...input },
      },
    )
  }

  public isSubscribed(input: AbpSubscriptionsGetByNameDto): Promise<AbpUserSubscriptionsResult> {
    return this.http.get<AbpUserSubscriptionsResult>(
      `/api/notifications/my-subscribes/is-subscribed/${encodeURIComponent(input.name)}`,
      {
        apiName: ABP_NOTIFICATIONS_REMOTE_SERVICE_NAME,
        params: { provider: input.provider },
      },
    )
  }

  public subscribe(input: AbpSubscriptionsGetByNameDto): Promise<void> {
    return this.http.post<void>('/api/notifications/my-subscribes', input, {
      apiName: ABP_NOTIFICATIONS_REMOTE_SERVICE_NAME,
    })
  }

  public unSubscribe(input: AbpSubscriptionsGetByNameDto): Promise<void> {
    return this.http.delete<void>('/api/notifications/my-subscribes', {
      apiName: ABP_NOTIFICATIONS_REMOTE_SERVICE_NAME,
      params: {
        name: input.name,
        provider: input.provider,
      },
    })
  }
}
