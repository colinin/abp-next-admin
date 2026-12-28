import type { AbpHttp } from '@abp/core'
import { ABP_HTTP, inject, injectable } from '@abp/core'
import { ABP_PLATFORM_REMOTE_SERVICE_NAME } from '../constants'
import type {
  AbpPackageBlobDto,
  AbpPackageBlobUploadInput,
  AbpPackageCreateDto,
  AbpPackageDto,
  AbpPackageGetLatestInput,
  AbpPackageGetPagedListInput,
  AbpPackageUpdateDto,
  AbpPagedResultDto,
  AbpRemoteDownloadedFile,
} from '../models'

/**
 * uni.uploadFile 使用小写 name 作为文件字段名，因此后端 PackageBlobUploadDto.Name
 * 必须放在大写 Name 表单字段，避免被 upload 适配器识别为文件字段。
 */
function buildBlobUploadData(input: AbpPackageBlobUploadInput): Record<string, string | number> {
  const data: Record<string, string | number> = {
    name: 'file',
    filePath: input.filePath,
    Name: input.name,
  }
  if (input.size !== undefined) data.Size = input.size
  if (input.summary !== undefined) data.Summary = input.summary
  if (input.contentType !== undefined) data.ContentType = input.contentType
  if (input.createdAt !== undefined) data.CreatedAt = input.createdAt
  if (input.updatedAt !== undefined) data.UpdatedAt = input.updatedAt
  if (input.license !== undefined) data.License = input.license
  if (input.authors !== undefined) data.Authors = input.authors
  return data
}

/** 应用包 HTTP 代理，对应 LINGYUN.Platform.Packages.PackageController。 */
@injectable()
export class AbpPackageService {
  public constructor(@inject(ABP_HTTP) private readonly http: AbpHttp) {}

  public create(input: AbpPackageCreateDto): Promise<AbpPackageDto> {
    return this.http.post<AbpPackageDto>('/api/platform/packages', input, {
      apiName: ABP_PLATFORM_REMOTE_SERVICE_NAME,
    })
  }

  public delete(id: string): Promise<void> {
    return this.http.delete<void>(`/api/platform/packages/${encodeURIComponent(id)}`, {
      apiName: ABP_PLATFORM_REMOTE_SERVICE_NAME,
    })
  }

  public uploadBlob(id: string, input: AbpPackageBlobUploadInput): Promise<AbpPackageBlobDto> {
    return this.http.post<AbpPackageBlobDto>(
      `/api/platform/packages/${encodeURIComponent(id)}/blob`,
      buildBlobUploadData(input),
      {
        apiName: ABP_PLATFORM_REMOTE_SERVICE_NAME,
        requestType: 'upload',
      },
    )
  }

  public removeBlob(id: string, name: string): Promise<void> {
    return this.http.delete<void>(
      `/api/platform/packages/${encodeURIComponent(id)}/blob/${encodeURIComponent(name)}`,
      { apiName: ABP_PLATFORM_REMOTE_SERVICE_NAME },
    )
  }

  /** 下载包文件到 uni-app 临时文件。 */
  public downloadBlob(id: string, name: string): Promise<AbpRemoteDownloadedFile> {
    return this.http.get<AbpRemoteDownloadedFile>(
      `/api/platform/packages/${encodeURIComponent(id)}/blob/${encodeURIComponent(name)}`,
      {
        apiName: ABP_PLATFORM_REMOTE_SERVICE_NAME,
        requestType: 'download',
      },
    )
  }

  public get(id: string): Promise<AbpPackageDto> {
    return this.http.get<AbpPackageDto>(`/api/platform/packages/${encodeURIComponent(id)}`, {
      apiName: ABP_PLATFORM_REMOTE_SERVICE_NAME,
    })
  }

  public getLatest(input: AbpPackageGetLatestInput): Promise<AbpPackageDto | null> {
    const baseUrl = `/api/platform/packages/${encodeURIComponent(input.name)}/latest`
    const url =
      input.version === undefined || input.version.length === 0
        ? baseUrl
        : `${baseUrl}/${encodeURIComponent(input.version)}`
    return this.http.get<AbpPackageDto | null>(url, {
      apiName: ABP_PLATFORM_REMOTE_SERVICE_NAME,
    })
  }

  public getList(
    input: AbpPackageGetPagedListInput = {},
  ): Promise<AbpPagedResultDto<AbpPackageDto>> {
    return this.http.get<AbpPagedResultDto<AbpPackageDto>>('/api/platform/packages', {
      apiName: ABP_PLATFORM_REMOTE_SERVICE_NAME,
      params: { ...input },
    })
  }

  public update(id: string, input: AbpPackageUpdateDto): Promise<AbpPackageDto> {
    return this.http.put<AbpPackageDto>(`/api/platform/packages/${encodeURIComponent(id)}`, input, {
      apiName: ABP_PLATFORM_REMOTE_SERVICE_NAME,
    })
  }
}
