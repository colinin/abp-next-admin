import type { AbpHttp } from '@abp/core'
import { ABP_HTTP, inject, injectable } from '@abp/core'
import { ABP_PLATFORM_REMOTE_SERVICE_NAME } from '../constants'
import type {
  AbpGetLayoutListInput,
  AbpLayoutCreateDto,
  AbpLayoutDto,
  AbpLayoutUpdateDto,
  AbpListResultDto,
  AbpPagedResultDto,
} from '../models'

/** 布局 HTTP 代理，对应 LINGYUN.Platform.Layouts.LayoutController。 */
@injectable()
export class AbpLayoutService {
  public constructor(@inject(ABP_HTTP) private readonly http: AbpHttp) {}

  public create(input: AbpLayoutCreateDto): Promise<AbpLayoutDto> {
    return this.http.post<AbpLayoutDto>('/api/platform/layouts', input, {
      apiName: ABP_PLATFORM_REMOTE_SERVICE_NAME,
    })
  }

  public delete(id: string): Promise<void> {
    return this.http.delete<void>(`/api/platform/layouts/${encodeURIComponent(id)}`, {
      apiName: ABP_PLATFORM_REMOTE_SERVICE_NAME,
    })
  }

  public get(id: string): Promise<AbpLayoutDto> {
    return this.http.get<AbpLayoutDto>(`/api/platform/layouts/${encodeURIComponent(id)}`, {
      apiName: ABP_PLATFORM_REMOTE_SERVICE_NAME,
    })
  }

  public getAll(): Promise<AbpListResultDto<AbpLayoutDto>> {
    return this.http.get<AbpListResultDto<AbpLayoutDto>>('/api/platform/layouts/all', {
      apiName: ABP_PLATFORM_REMOTE_SERVICE_NAME,
    })
  }

  public getList(input: AbpGetLayoutListInput = {}): Promise<AbpPagedResultDto<AbpLayoutDto>> {
    return this.http.get<AbpPagedResultDto<AbpLayoutDto>>('/api/platform/layouts', {
      apiName: ABP_PLATFORM_REMOTE_SERVICE_NAME,
      params: { ...input },
    })
  }

  public update(id: string, input: AbpLayoutUpdateDto): Promise<AbpLayoutDto> {
    return this.http.put<AbpLayoutDto>(`/api/platform/layouts/${encodeURIComponent(id)}`, input, {
      apiName: ABP_PLATFORM_REMOTE_SERVICE_NAME,
    })
  }
}
