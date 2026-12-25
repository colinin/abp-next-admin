import { ABP_HTTP } from '@abp/core'
import type { AbpHttp } from '@abp/core'
import { inject, injectable } from 'tsyringe'
import { ABP_ACCOUNT_REMOTE_SERVICE_NAME } from '../constants'
import type { AbpPagedResultDto, AbpSecurityLogDto, AbpSecurityLogGetListInput } from '../models'

/** 当前用户安全日志的 HTTP 代理。 */
@injectable()
export class AbpMySecurityLogService {
  public constructor(@inject(ABP_HTTP) private readonly http: AbpHttp) {}

  public getList(
    input: AbpSecurityLogGetListInput = {},
  ): Promise<AbpPagedResultDto<AbpSecurityLogDto>> {
    return this.http.get<AbpPagedResultDto<AbpSecurityLogDto>>('/api/account/security-logs', {
      apiName: ABP_ACCOUNT_REMOTE_SERVICE_NAME,
      params: {
        startTime: input.startTime,
        endTime: input.endTime,
        applicationName: input.applicationName,
        identity: input.identity,
        actionName: input.actionName,
        clientId: input.clientId,
        correlationId: input.correlationId,
        sorting: input.sorting,
        skipCount: input.skipCount,
        maxResultCount: input.maxResultCount,
      },
    })
  }

  public get(id: string): Promise<AbpSecurityLogDto> {
    return this.http.get<AbpSecurityLogDto>(
      `/api/account/security-logs/${encodeURIComponent(id)}`,
      { apiName: ABP_ACCOUNT_REMOTE_SERVICE_NAME },
    )
  }

  public delete(id: string): Promise<void> {
    return this.http.delete<void>(`/api/account/security-logs/${encodeURIComponent(id)}`, {
      apiName: ABP_ACCOUNT_REMOTE_SERVICE_NAME,
    })
  }
}
