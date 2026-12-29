import type { AbpHttp } from '@abp/core'
import { ABP_HTTP, inject, injectable } from '@abp/core'
import { ABP_NOTIFICATIONS_REMOTE_SERVICE_NAME } from '../constants'
import type {
  AbpNotificationMarkReadStateInput,
  AbpPagedResultDto,
  AbpUserNotificationDto,
  AbpUserNotificationGetByPagedDto,
} from '../models'

/**
 * 当前用户通知 HTTP 代理，对应 LINGYUN.Abp.Notifications.MyNotificationController。
 * 后端路由拼写为 my-notifilers，与控制器保持一致。
 */
@injectable()
export class AbpMyNotificationService {
  public constructor(@inject(ABP_HTTP) private readonly http: AbpHttp) {}

  public delete(id: number): Promise<void> {
    return this.http.delete<void>(
      `/api/notifications/my-notifilers/${encodeURIComponent(String(id))}`,
      { apiName: ABP_NOTIFICATIONS_REMOTE_SERVICE_NAME },
    )
  }

  public get(id: number): Promise<AbpUserNotificationDto> {
    return this.http.get<AbpUserNotificationDto>(
      `/api/notifications/my-notifilers/${encodeURIComponent(String(id))}`,
      { apiName: ABP_NOTIFICATIONS_REMOTE_SERVICE_NAME },
    )
  }

  public getList(
    input: AbpUserNotificationGetByPagedDto = {},
  ): Promise<AbpPagedResultDto<AbpUserNotificationDto>> {
    return this.http.get<AbpPagedResultDto<AbpUserNotificationDto>>(
      '/api/notifications/my-notifilers',
      {
        apiName: ABP_NOTIFICATIONS_REMOTE_SERVICE_NAME,
        params: { ...input },
      },
    )
  }

  public markReadState(input: AbpNotificationMarkReadStateInput): Promise<void> {
    return this.http.put<void>('/api/notifications/my-notifilers/mark-read-state', input, {
      apiName: ABP_NOTIFICATIONS_REMOTE_SERVICE_NAME,
    })
  }
}
