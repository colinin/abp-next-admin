import type { AbpHttp } from '@abp/core'
import { ABP_HTTP, inject, injectable } from '@abp/core'
import { ABP_PLATFORM_REMOTE_SERVICE_NAME } from '../constants'
import type { AbpFeedbackAttachmentTempFileDto, AbpRemoteDownloadedFile } from '../models'

/** 反馈附件 HTTP 代理，对应 LINGYUN.Platform.Feedbacks.FeedbackAttachmentController。 */
@injectable()
export class AbpFeedbackAttachmentService {
  public constructor(@inject(ABP_HTTP) private readonly http: AbpHttp) {}

  /** 下载反馈附件到 uni-app 临时文件。 */
  public get(feedbackId: string, name: string): Promise<AbpRemoteDownloadedFile> {
    return this.http.get<AbpRemoteDownloadedFile>(
      `/api/platform/feedbacks/${encodeURIComponent(feedbackId)}/attachments/${encodeURIComponent(name)}`,
      {
        apiName: ABP_PLATFORM_REMOTE_SERVICE_NAME,
        requestType: 'download',
      },
    )
  }

  /**
   * 上传反馈附件到临时目录。
   * fieldName 是表单文件字段名，默认与后端 FeedbackAttachmentUploadInput.File 匹配。
   */
  public upload(filePath: string, fieldName = 'file'): Promise<AbpFeedbackAttachmentTempFileDto> {
    return this.http.post<AbpFeedbackAttachmentTempFileDto>(
      '/api/platform/feedbacks/attachments/upload',
      { name: fieldName, filePath },
      {
        apiName: ABP_PLATFORM_REMOTE_SERVICE_NAME,
        requestType: 'upload',
      },
    )
  }

  public delete(feedbackId: string, name: string): Promise<void> {
    return this.http.delete<void>(
      `/api/platform/feedbacks/${encodeURIComponent(feedbackId)}/attachments/${encodeURIComponent(name)}`,
      { apiName: ABP_PLATFORM_REMOTE_SERVICE_NAME },
    )
  }
}
