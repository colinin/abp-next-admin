import type { AbpHttp } from '@abp/core'
import { ABP_HTTP, inject, injectable } from '@abp/core'
import { ABP_PLATFORM_REMOTE_SERVICE_NAME } from '../constants'
import type { AbpDataDto, AbpListResultDto } from '../models'

/** 公用数据字典只读代理，对应 LINGYUN.Platform.Datas.GlobalDataController。 */
@injectable()
export class AbpGlobalDataService {
  public constructor(@inject(ABP_HTTP) private readonly http: AbpHttp) {}

  public get(id: string): Promise<AbpDataDto> {
    return this.http.get<AbpDataDto>(`/api/platform/global-datas/${encodeURIComponent(id)}`, {
      apiName: ABP_PLATFORM_REMOTE_SERVICE_NAME,
    })
  }

  public getByName(name: string): Promise<AbpDataDto> {
    return this.http.get<AbpDataDto>(
      `/api/platform/global-datas/by-name/${encodeURIComponent(name)}`,
      { apiName: ABP_PLATFORM_REMOTE_SERVICE_NAME },
    )
  }

  public getAll(): Promise<AbpListResultDto<AbpDataDto>> {
    return this.http.get<AbpListResultDto<AbpDataDto>>('/api/platform/global-datas/all', {
      apiName: ABP_PLATFORM_REMOTE_SERVICE_NAME,
    })
  }
}
