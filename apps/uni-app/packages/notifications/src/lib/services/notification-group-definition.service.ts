import type { AbpHttp } from '@abp/core'
import { ABP_HTTP, inject, injectable } from '@abp/core'
import { ABP_NOTIFICATIONS_REMOTE_SERVICE_NAME } from '../constants'
import type {
  AbpListResultDto,
  AbpNotificationGroupDefinitionCreateDto,
  AbpNotificationGroupDefinitionDto,
  AbpNotificationGroupDefinitionGetListInput,
  AbpNotificationGroupDefinitionUpdateDto,
} from '../models'

/** 通知分组定义 HTTP 代理，对应 NotificationGroupDefinitionController。 */
@injectable()
export class AbpNotificationGroupDefinitionService {
  public constructor(@inject(ABP_HTTP) private readonly http: AbpHttp) {}

  public create(
    input: AbpNotificationGroupDefinitionCreateDto,
  ): Promise<AbpNotificationGroupDefinitionDto> {
    return this.http.post<AbpNotificationGroupDefinitionDto>(
      '/api/notifications/definitions/groups',
      input,
      { apiName: ABP_NOTIFICATIONS_REMOTE_SERVICE_NAME },
    )
  }

  public delete(name: string): Promise<void> {
    return this.http.delete<void>(
      `/api/notifications/definitions/groups/${encodeURIComponent(name)}`,
      { apiName: ABP_NOTIFICATIONS_REMOTE_SERVICE_NAME },
    )
  }

  public get(name: string): Promise<AbpNotificationGroupDefinitionDto> {
    return this.http.get<AbpNotificationGroupDefinitionDto>(
      `/api/notifications/definitions/groups/${encodeURIComponent(name)}`,
      { apiName: ABP_NOTIFICATIONS_REMOTE_SERVICE_NAME },
    )
  }

  public getList(
    input: AbpNotificationGroupDefinitionGetListInput = {},
  ): Promise<AbpListResultDto<AbpNotificationGroupDefinitionDto>> {
    return this.http.get<AbpListResultDto<AbpNotificationGroupDefinitionDto>>(
      '/api/notifications/definitions/groups',
      {
        apiName: ABP_NOTIFICATIONS_REMOTE_SERVICE_NAME,
        params: { ...input },
      },
    )
  }

  public update(
    name: string,
    input: AbpNotificationGroupDefinitionUpdateDto,
  ): Promise<AbpNotificationGroupDefinitionDto> {
    return this.http.put<AbpNotificationGroupDefinitionDto>(
      `/api/notifications/definitions/groups/${encodeURIComponent(name)}`,
      input,
      { apiName: ABP_NOTIFICATIONS_REMOTE_SERVICE_NAME },
    )
  }
}
