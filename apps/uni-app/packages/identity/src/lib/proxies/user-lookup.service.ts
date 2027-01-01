import type { AbpHttp, ListResultDto } from '@abp/core'
import { ABP_HTTP, inject, injectable } from '@abp/core'
import { ABP_IDENTITY_REMOTE_SERVICE_NAME } from '../constants'
import type {
  AbpIdentityUserDataDto,
  AbpIdentityUserLookupCountInput,
  AbpIdentityUserLookupSearchInput,
} from '../models'

const USER_LOOKUP_URL = '/api/identity/users/lookup'

/** ABP Identity 用户查找控制器 HTTP 代理。 */
@injectable()
export class AbpIdentityUserLookupService {
  public constructor(@inject(ABP_HTTP) private readonly http: AbpHttp) {}

  public findById(id: string): Promise<AbpIdentityUserDataDto> {
    return this.http.get<AbpIdentityUserDataDto>(`${USER_LOOKUP_URL}/${encodeURIComponent(id)}`, {
      apiName: ABP_IDENTITY_REMOTE_SERVICE_NAME,
    })
  }

  public findByUsername(userName: string): Promise<AbpIdentityUserDataDto> {
    return this.http.get<AbpIdentityUserDataDto>(
      `${USER_LOOKUP_URL}/by-username/${encodeURIComponent(userName)}`,
      { apiName: ABP_IDENTITY_REMOTE_SERVICE_NAME },
    )
  }

  public search(
    input: AbpIdentityUserLookupSearchInput = {},
  ): Promise<ListResultDto<AbpIdentityUserDataDto>> {
    return this.http.get<ListResultDto<AbpIdentityUserDataDto>>(`${USER_LOOKUP_URL}/search`, {
      apiName: ABP_IDENTITY_REMOTE_SERVICE_NAME,
      params: { ...input },
    })
  }

  public count(input: AbpIdentityUserLookupCountInput = {}): Promise<number> {
    return this.http.get<number>(`${USER_LOOKUP_URL}/count`, {
      apiName: ABP_IDENTITY_REMOTE_SERVICE_NAME,
      params: { ...input },
    })
  }
}
