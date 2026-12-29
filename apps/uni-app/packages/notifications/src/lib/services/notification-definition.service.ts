import type { AbpHttp } from '@abp/core'
import { ABP_HTTP, inject, injectable } from '@abp/core'
import { ABP_NOTIFICATIONS_REMOTE_SERVICE_NAME } from '../constants'
import type {
  AbpListResultDto,
  AbpNotificationDefinitionCreateDto,
  AbpNotificationDefinitionDto,
  AbpNotificationDefinitionGetListInput,
  AbpNotificationDefinitionUpdateDto,
} from '../models'

/** 通知定义 HTTP 代理，对应 NotificationDefinitionController。 */
@injectable()
export class AbpNotificationDefinitionService {
  public constructor(@inject(ABP_HTTP) private readonly http: AbpHttp) {}

  public create(input: AbpNotificationDefinitionCreateDto): Promise<AbpNotificationDefinitionDto> {
    return this.http.post<AbpNotificationDefinitionDto>(
      '/api/notifications/definitions/notifications',
      input,
      { apiName: ABP_NOTIFICATIONS_REMOTE_SERVICE_NAME },
    )
  }

  public delete(name: string): Promise<void> {
    return this.http.delete<void>(
      `/api/notifications/definitions/notifications/${encodeURIComponent(name)}`,
      { apiName: ABP_NOTIFICATIONS_REMOTE_SERVICE_NAME },
    )
  }

  public get(name: string): Promise<AbpNotificationDefinitionDto> {
    return this.http.get<AbpNotificationDefinitionDto>(
      `/api/notifications/definitions/notifications/${encodeURIComponent(name)}`,
      { apiName: ABP_NOTIFICATIONS_REMOTE_SERVICE_NAME },
    )
  }

  public getList(
    input: AbpNotificationDefinitionGetListInput = {},
  ): Promise<AbpListResultDto<AbpNotificationDefinitionDto>> {
    return this.http.get<AbpListResultDto<AbpNotificationDefinitionDto>>(
      '/api/notifications/definitions/notifications',
      {
        apiName: ABP_NOTIFICATIONS_REMOTE_SERVICE_NAME,
        params: { ...input },
      },
    )
  }

  public update(
    name: string,
    input: AbpNotificationDefinitionUpdateDto,
  ): Promise<AbpNotificationDefinitionDto> {
    return this.http.put<AbpNotificationDefinitionDto>(
      `/api/notifications/definitions/notifications/${encodeURIComponent(name)}`,
      input,
      { apiName: ABP_NOTIFICATIONS_REMOTE_SERVICE_NAME },
    )
  }
}
