import type { AbpHttp, ListResultDto, PagedResultDto } from '@abp/core'
import { ABP_HTTP, inject, injectable } from '@abp/core'
import { ABP_IDENTITY_REMOTE_SERVICE_NAME } from '../constants'
import type {
  AbpIdentityClaimTypeCreateDto,
  AbpIdentityClaimTypeDto,
  AbpIdentityClaimTypeGetListInput,
  AbpIdentityClaimTypeUpdateDto,
} from '../models'

const CLAIM_TYPES_URL = '/api/identity/claim-types'

/** LINGYUN Identity 声明类型控制器 HTTP 代理。 */
@injectable()
export class AbpIdentityClaimTypeService {
  public constructor(@inject(ABP_HTTP) private readonly http: AbpHttp) {}

  public create(input: AbpIdentityClaimTypeCreateDto): Promise<AbpIdentityClaimTypeDto> {
    return this.http.post<AbpIdentityClaimTypeDto>(CLAIM_TYPES_URL, input, {
      apiName: ABP_IDENTITY_REMOTE_SERVICE_NAME,
    })
  }

  public delete(id: string): Promise<void> {
    return this.http.delete<void>(`${CLAIM_TYPES_URL}/${encodeURIComponent(id)}`, {
      apiName: ABP_IDENTITY_REMOTE_SERVICE_NAME,
    })
  }

  public getActiveList(): Promise<ListResultDto<AbpIdentityClaimTypeDto>> {
    return this.http.get<ListResultDto<AbpIdentityClaimTypeDto>>(
      `${CLAIM_TYPES_URL}/actived-list`,
      { apiName: ABP_IDENTITY_REMOTE_SERVICE_NAME },
    )
  }

  public get(id: string): Promise<AbpIdentityClaimTypeDto> {
    return this.http.get<AbpIdentityClaimTypeDto>(`${CLAIM_TYPES_URL}/${encodeURIComponent(id)}`, {
      apiName: ABP_IDENTITY_REMOTE_SERVICE_NAME,
    })
  }

  public getList(
    input: AbpIdentityClaimTypeGetListInput = {},
  ): Promise<PagedResultDto<AbpIdentityClaimTypeDto>> {
    return this.http.get<PagedResultDto<AbpIdentityClaimTypeDto>>(CLAIM_TYPES_URL, {
      apiName: ABP_IDENTITY_REMOTE_SERVICE_NAME,
      params: { ...input },
    })
  }

  public update(
    id: string,
    input: AbpIdentityClaimTypeUpdateDto,
  ): Promise<AbpIdentityClaimTypeDto> {
    return this.http.put<AbpIdentityClaimTypeDto>(
      `${CLAIM_TYPES_URL}/${encodeURIComponent(id)}`,
      input,
      { apiName: ABP_IDENTITY_REMOTE_SERVICE_NAME },
    )
  }
}
