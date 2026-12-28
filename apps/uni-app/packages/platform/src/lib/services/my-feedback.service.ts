import type { AbpHttp } from '@abp/core'
import { ABP_HTTP, inject, injectable } from '@abp/core'
import { ABP_PLATFORM_REMOTE_SERVICE_NAME } from '../constants'
import type { AbpFeedbackDto, AbpFeedbackGetListInput, AbpPagedResultDto } from '../models'

/** 当前用户反馈 HTTP 代理，对应 LINGYUN.Platform.Feedbacks.MyFeedbackController。 */
@injectable()
export class AbpMyFeedbackService {
  public constructor(@inject(ABP_HTTP) private readonly http: AbpHttp) {}

  public getMyFeedbacks(
    input: AbpFeedbackGetListInput = {},
  ): Promise<AbpPagedResultDto<AbpFeedbackDto>> {
    return this.http.get<AbpPagedResultDto<AbpFeedbackDto>>('/api/platform/my-feedbacks', {
      apiName: ABP_PLATFORM_REMOTE_SERVICE_NAME,
      params: { ...input },
    })
  }
}
