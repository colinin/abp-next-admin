import type { AbpHttp } from '@abp/core'
import { ABP_HTTP, inject, injectable } from '@abp/core'
import { ABP_PLATFORM_REMOTE_SERVICE_NAME } from '../constants'
import type {
  AbpDataCreateDto,
  AbpDataDto,
  AbpDataItemCreateDto,
  AbpDataItemUpdateDto,
  AbpDataMoveDto,
  AbpDataUpdateDto,
  AbpGetDataListInput,
  AbpListResultDto,
  AbpPagedResultDto,
} from '../models'

/** 数据字典 HTTP 代理，对应 LINGYUN.Platform.Datas.DataController。 */
@injectable()
export class AbpDataService {
  public constructor(@inject(ABP_HTTP) private readonly http: AbpHttp) {}

  public create(input: AbpDataCreateDto): Promise<AbpDataDto> {
    return this.http.post<AbpDataDto>('/api/platform/datas', input, {
      apiName: ABP_PLATFORM_REMOTE_SERVICE_NAME,
    })
  }

  public createItem(id: string, input: AbpDataItemCreateDto): Promise<void> {
    return this.http.post<void>(`/api/platform/datas/${encodeURIComponent(id)}/items`, input, {
      apiName: ABP_PLATFORM_REMOTE_SERVICE_NAME,
    })
  }

  public delete(id: string): Promise<void> {
    return this.http.delete<void>(`/api/platform/datas/${encodeURIComponent(id)}`, {
      apiName: ABP_PLATFORM_REMOTE_SERVICE_NAME,
    })
  }

  public deleteItem(id: string, name: string): Promise<void> {
    return this.http.delete<void>(
      `/api/platform/datas/${encodeURIComponent(id)}/items/${encodeURIComponent(name)}`,
      { apiName: ABP_PLATFORM_REMOTE_SERVICE_NAME },
    )
  }

  public get(id: string): Promise<AbpDataDto> {
    return this.http.get<AbpDataDto>(`/api/platform/datas/${encodeURIComponent(id)}`, {
      apiName: ABP_PLATFORM_REMOTE_SERVICE_NAME,
    })
  }

  public getByName(name: string): Promise<AbpDataDto> {
    return this.http.get<AbpDataDto>(`/api/platform/datas/by-name/${encodeURIComponent(name)}`, {
      apiName: ABP_PLATFORM_REMOTE_SERVICE_NAME,
    })
  }

  public getAll(): Promise<AbpListResultDto<AbpDataDto>> {
    return this.http.get<AbpListResultDto<AbpDataDto>>('/api/platform/datas/all', {
      apiName: ABP_PLATFORM_REMOTE_SERVICE_NAME,
    })
  }

  public getList(input: AbpGetDataListInput = {}): Promise<AbpPagedResultDto<AbpDataDto>> {
    return this.http.get<AbpPagedResultDto<AbpDataDto>>('/api/platform/datas', {
      apiName: ABP_PLATFORM_REMOTE_SERVICE_NAME,
      params: { ...input },
    })
  }

  public move(id: string, input: AbpDataMoveDto): Promise<AbpDataDto> {
    return this.http.put<AbpDataDto>(`/api/platform/datas/${encodeURIComponent(id)}/move`, input, {
      apiName: ABP_PLATFORM_REMOTE_SERVICE_NAME,
    })
  }

  public update(id: string, input: AbpDataUpdateDto): Promise<AbpDataDto> {
    return this.http.put<AbpDataDto>(`/api/platform/datas/${encodeURIComponent(id)}`, input, {
      apiName: ABP_PLATFORM_REMOTE_SERVICE_NAME,
    })
  }

  public updateItem(id: string, name: string, input: AbpDataItemUpdateDto): Promise<void> {
    return this.http.put<void>(
      `/api/platform/datas/${encodeURIComponent(id)}/items/${encodeURIComponent(name)}`,
      input,
      { apiName: ABP_PLATFORM_REMOTE_SERVICE_NAME },
    )
  }
}
