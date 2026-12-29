import type { AbpHttp, AbpNameValue } from '@abp/core'
import { ABP_HTTP, inject, injectable } from '@abp/core'
import { ABP_NOTIFICATIONS_REMOTE_SERVICE_NAME } from '../constants'
import type {
  AbpListResultDto,
  AbpNotificationGroupDto,
  AbpNotificationSendDto,
  AbpNotificationTemplateDto,
  AbpNotificationTemplateSendDto,
} from '../models'

/** 通知发送与可用定义 HTTP 代理，对应 NotificationController。 */
@injectable()
export class AbpNotificationService {
  public constructor(@inject(ABP_HTTP) private readonly http: AbpHttp) {}

  public getAssignableNotifiers(): Promise<AbpListResultDto<AbpNotificationGroupDto>> {
    return this.http.get<AbpListResultDto<AbpNotificationGroupDto>>(
      '/api/notifications/assignables',
      { apiName: ABP_NOTIFICATIONS_REMOTE_SERVICE_NAME },
    )
  }

  public getAssignableProviders(): Promise<AbpListResultDto<AbpNameValue>> {
    return this.http.get<AbpListResultDto<AbpNameValue>>(
      '/api/notifications/assignable-providers',
      { apiName: ABP_NOTIFICATIONS_REMOTE_SERVICE_NAME },
    )
  }

  public getAssignableTemplates(): Promise<AbpListResultDto<AbpNotificationTemplateDto>> {
    return this.http.get<AbpListResultDto<AbpNotificationTemplateDto>>(
      '/api/notifications/assignable-templates',
      { apiName: ABP_NOTIFICATIONS_REMOTE_SERVICE_NAME },
    )
  }

  public send(input: AbpNotificationSendDto): Promise<void> {
    return this.http.post<void>('/api/notifications/send', input, {
      apiName: ABP_NOTIFICATIONS_REMOTE_SERVICE_NAME,
    })
  }

  public sendTemplate(input: AbpNotificationTemplateSendDto): Promise<void> {
    return this.http.post<void>('/api/notifications/send/template', input, {
      apiName: ABP_NOTIFICATIONS_REMOTE_SERVICE_NAME,
    })
  }
}
