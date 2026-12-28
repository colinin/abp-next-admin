import type { AbpHttp } from '@abp/core'
import { ABP_HTTP, inject, injectable } from '@abp/core'
import { ABP_PLATFORM_REMOTE_SERVICE_NAME } from '../constants'
import type { AbpPagedResultDto, AbpSmsMessageDto, AbpSmsMessageGetListInput } from '../models'

/** 短信消息 HTTP 代理，对应 LINGYUN.Platform.Messages.SmsMessageController。 */
@injectable()
export class AbpSmsMessageService {
  public constructor(@inject(ABP_HTTP) private readonly http: AbpHttp) {}

  public delete(id: string): Promise<void> {
    return this.http.delete<void>(`/api/platform/messages/sms/${encodeURIComponent(id)}`, {
      apiName: ABP_PLATFORM_REMOTE_SERVICE_NAME,
    })
  }

  public get(id: string): Promise<AbpSmsMessageDto> {
    return this.http.get<AbpSmsMessageDto>(`/api/platform/messages/sms/${encodeURIComponent(id)}`, {
      apiName: ABP_PLATFORM_REMOTE_SERVICE_NAME,
    })
  }

  public getList(
    input: AbpSmsMessageGetListInput = {},
  ): Promise<AbpPagedResultDto<AbpSmsMessageDto>> {
    return this.http.get<AbpPagedResultDto<AbpSmsMessageDto>>('/api/platform/messages/sms', {
      apiName: ABP_PLATFORM_REMOTE_SERVICE_NAME,
      params: { ...input },
    })
  }

  public send(id: string): Promise<void> {
    return this.http.post<void>(
      `/api/platform/messages/sms/${encodeURIComponent(id)}/send`,
      undefined,
      { apiName: ABP_PLATFORM_REMOTE_SERVICE_NAME },
    )
  }
}
