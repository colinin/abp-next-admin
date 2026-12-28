import type { AbpHttp } from '@abp/core'
import { ABP_HTTP, inject, injectable } from '@abp/core'
import { ABP_PLATFORM_REMOTE_SERVICE_NAME } from '../constants'
import type { AbpEmailMessageDto, AbpEmailMessageGetListInput, AbpPagedResultDto } from '../models'

/** 邮件消息 HTTP 代理，对应 LINGYUN.Platform.Messages.EmailMessageController。 */
@injectable()
export class AbpEmailMessageService {
  public constructor(@inject(ABP_HTTP) private readonly http: AbpHttp) {}

  public delete(id: string): Promise<void> {
    return this.http.delete<void>(`/api/platform/messages/email/${encodeURIComponent(id)}`, {
      apiName: ABP_PLATFORM_REMOTE_SERVICE_NAME,
    })
  }

  public get(id: string): Promise<AbpEmailMessageDto> {
    return this.http.get<AbpEmailMessageDto>(
      `/api/platform/messages/email/${encodeURIComponent(id)}`,
      { apiName: ABP_PLATFORM_REMOTE_SERVICE_NAME },
    )
  }

  public getList(
    input: AbpEmailMessageGetListInput = {},
  ): Promise<AbpPagedResultDto<AbpEmailMessageDto>> {
    return this.http.get<AbpPagedResultDto<AbpEmailMessageDto>>('/api/platform/messages/email', {
      apiName: ABP_PLATFORM_REMOTE_SERVICE_NAME,
      params: { ...input },
    })
  }

  public send(id: string): Promise<void> {
    return this.http.post<void>(
      `/api/platform/messages/email/${encodeURIComponent(id)}/send`,
      undefined,
      { apiName: ABP_PLATFORM_REMOTE_SERVICE_NAME },
    )
  }
}
