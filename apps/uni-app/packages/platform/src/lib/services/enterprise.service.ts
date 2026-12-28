import type { AbpHttp } from '@abp/core'
import { ABP_HTTP, inject, injectable } from '@abp/core'
import { ABP_PLATFORM_REMOTE_SERVICE_NAME } from '../constants'
import type {
  AbpEnterpriseCreateDto,
  AbpEnterpriseDto,
  AbpEnterpriseGetListInput,
  AbpEnterpriseUpdateDto,
  AbpPagedResultDto,
} from '../models'

/** 企业门户 HTTP 代理，对应 LINGYUN.Platform.Portal.EnterpriseController。 */
@injectable()
export class AbpEnterpriseService {
  public constructor(@inject(ABP_HTTP) private readonly http: AbpHttp) {}

  public create(input: AbpEnterpriseCreateDto): Promise<AbpEnterpriseDto> {
    return this.http.post<AbpEnterpriseDto>('/api/platform/enterprise', input, {
      apiName: ABP_PLATFORM_REMOTE_SERVICE_NAME,
    })
  }

  public delete(id: string): Promise<void> {
    return this.http.delete<void>(`/api/platform/enterprise/${encodeURIComponent(id)}`, {
      apiName: ABP_PLATFORM_REMOTE_SERVICE_NAME,
    })
  }

  public get(id: string): Promise<AbpEnterpriseDto> {
    return this.http.get<AbpEnterpriseDto>(`/api/platform/enterprise/${encodeURIComponent(id)}`, {
      apiName: ABP_PLATFORM_REMOTE_SERVICE_NAME,
    })
  }

  public getList(
    input: AbpEnterpriseGetListInput = {},
  ): Promise<AbpPagedResultDto<AbpEnterpriseDto>> {
    return this.http.get<AbpPagedResultDto<AbpEnterpriseDto>>('/api/platform/enterprise', {
      apiName: ABP_PLATFORM_REMOTE_SERVICE_NAME,
      params: { ...input },
    })
  }

  public update(id: string, input: AbpEnterpriseUpdateDto): Promise<AbpEnterpriseDto> {
    return this.http.put<AbpEnterpriseDto>(
      `/api/platform/enterprise/${encodeURIComponent(id)}`,
      input,
      { apiName: ABP_PLATFORM_REMOTE_SERVICE_NAME },
    )
  }
}
