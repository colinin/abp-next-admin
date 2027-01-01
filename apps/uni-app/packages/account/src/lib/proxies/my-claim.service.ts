import { ABP_HTTP } from '@abp/core'
import type { AbpHttp } from '@abp/core'
import { inject, injectable } from 'tsyringe'
import { ABP_ACCOUNT_REMOTE_SERVICE_NAME } from '../constants'
import type { AbpGetUserClaimStateDto } from '../models'

/** 当前用户自定义 claim 的绑定状态与重置。 */
@injectable()
export class AbpMyClaimService {
  public constructor(@inject(ABP_HTTP) private readonly http: AbpHttp) {}

  public getState(claimType: string): Promise<AbpGetUserClaimStateDto> {
    return this.http.get<AbpGetUserClaimStateDto>(
      `/api/account/my-claim/state/${encodeURIComponent(claimType)}`,
      { apiName: ABP_ACCOUNT_REMOTE_SERVICE_NAME },
    )
  }

  public reset(claimType: string): Promise<void> {
    return this.http.delete<void>(`/api/account/my-claim/reset/${encodeURIComponent(claimType)}`, {
      apiName: ABP_ACCOUNT_REMOTE_SERVICE_NAME,
    })
  }
}
