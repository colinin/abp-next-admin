import type { AbpHttp } from '@abp/core'
import { ABP_HTTP, inject, injectable } from '@abp/core'
import { ABP_PLATFORM_REMOTE_SERVICE_NAME } from '../constants'
import type {
  AbpFeedbackCreateDto,
  AbpFeedbackDto,
  AbpFeedbackGetListInput,
  AbpPagedResultDto,
} from '../models'

/** 反馈管理 HTTP 代理，对应 LINGYUN.Platform.Feedbacks.FeedbackController。 */
@injectable()
export class AbpFeedbackService {
  public constructor(@inject(ABP_HTTP) private readonly http: AbpHttp) {}

  public create(input: AbpFeedbackCreateDto): Promise<AbpFeedbackDto> {
    return this.http.post<AbpFeedbackDto>('/api/platform/feedbacks', input, {
      apiName: ABP_PLATFORM_REMOTE_SERVICE_NAME,
    })
  }

  public delete(id: string): Promise<void> {
    return this.http.delete<void>(`/api/platform/feedbacks/${encodeURIComponent(id)}`, {
      apiName: ABP_PLATFORM_REMOTE_SERVICE_NAME,
    })
  }

  public get(id: string): Promise<AbpFeedbackDto> {
    return this.http.get<AbpFeedbackDto>(`/api/platform/feedbacks/${encodeURIComponent(id)}`, {
      apiName: ABP_PLATFORM_REMOTE_SERVICE_NAME,
    })
  }

  public getList(input: AbpFeedbackGetListInput = {}): Promise<AbpPagedResultDto<AbpFeedbackDto>> {
    return this.http.get<AbpPagedResultDto<AbpFeedbackDto>>('/api/platform/feedbacks', {
      apiName: ABP_PLATFORM_REMOTE_SERVICE_NAME,
      params: { ...input },
    })
  }
}
