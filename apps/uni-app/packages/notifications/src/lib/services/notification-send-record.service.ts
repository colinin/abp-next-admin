import type { AbpHttp } from '@abp/core'
import { ABP_HTTP, inject, injectable } from '@abp/core'
import { ABP_NOTIFICATIONS_REMOTE_SERVICE_NAME } from '../constants'
import type {
  AbpNotificationSendRecordDto,
  AbpNotificationSendRecordGetPagedListInput,
  AbpPagedResultDto,
} from '../models'

/** 通知发送记录 HTTP 代理，对应 NotificationSendRecordController。 */
@injectable()
export class AbpNotificationSendRecordService {
  public constructor(@inject(ABP_HTTP) private readonly http: AbpHttp) {}

  public delete(id: number): Promise<void> {
    return this.http.delete<void>(
      `/api/notifications/send-records/${encodeURIComponent(String(id))}`,
      { apiName: ABP_NOTIFICATIONS_REMOTE_SERVICE_NAME },
    )
  }

  public getList(
    input: AbpNotificationSendRecordGetPagedListInput = {},
  ): Promise<AbpPagedResultDto<AbpNotificationSendRecordDto>> {
    return this.http.get<AbpPagedResultDto<AbpNotificationSendRecordDto>>(
      '/api/notifications/send-records',
      {
        apiName: ABP_NOTIFICATIONS_REMOTE_SERVICE_NAME,
        params: { ...input },
      },
    )
  }

  public reSend(id: number): Promise<void> {
    return this.http.post<void>(
      `/api/notifications/send-records/${encodeURIComponent(String(id))}/re-send`,
      undefined,
      { apiName: ABP_NOTIFICATIONS_REMOTE_SERVICE_NAME },
    )
  }
}
