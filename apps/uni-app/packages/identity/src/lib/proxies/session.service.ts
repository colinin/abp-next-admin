import type { AbpHttp, PagedResultDto } from '@abp/core'
import { ABP_HTTP, inject, injectable } from '@abp/core'
import { ABP_IDENTITY_REMOTE_SERVICE_NAME } from '../constants'
import type { AbpIdentitySessionDto, AbpIdentitySessionGetListInput } from '../models'

const SESSIONS_URL = '/api/identity/sessions'

/** LINGYUN Identity 用户会话控制器 HTTP 代理。 */
@injectable()
export class AbpIdentitySessionService {
  public constructor(@inject(ABP_HTTP) private readonly http: AbpHttp) {}

  public getList(
    input: AbpIdentitySessionGetListInput = {},
  ): Promise<PagedResultDto<AbpIdentitySessionDto>> {
    return this.http.get<PagedResultDto<AbpIdentitySessionDto>>(SESSIONS_URL, {
      apiName: ABP_IDENTITY_REMOTE_SERVICE_NAME,
      params: { ...input },
    })
  }

  public revoke(sessionId: string): Promise<void> {
    return this.http.delete<void>(`${SESSIONS_URL}/${encodeURIComponent(sessionId)}/revoke`, {
      apiName: ABP_IDENTITY_REMOTE_SERVICE_NAME,
    })
  }
}
