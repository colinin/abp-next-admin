import type {
  AbpCreationAuditedEntityDto,
  AbpExtensibleAuditedEntityDto,
  AbpExtensibleObject,
  AbpPagedAndSortedResultRequestDto,
} from './common.models'

export enum AbpPackageLevel {
  None = -1,
  Resource = 0,
  Full = 1,
}

export interface AbpPackageBlobDto
  extends AbpCreationAuditedEntityDto<number>, AbpExtensibleObject {
  name: string
  url?: string
  size?: number
  summary?: string
  createdAt?: string
  updatedAt?: string
  license?: string
  authors?: string
  sha256?: string
  contentType?: string
  downloadCount: number
}

export interface AbpPackageDto extends AbpExtensibleAuditedEntityDto {
  concurrencyStamp: string
  name: string
  note: string
  version: string
  description?: string
  forceUpdate: boolean
  authors?: string
  level: AbpPackageLevel
  blobs: AbpPackageBlobDto[]
}

export interface AbpPackageCreateOrUpdateDto {
  note: string
  description?: string
  forceUpdate: boolean
  authors?: string
  level: AbpPackageLevel
}

export interface AbpPackageCreateDto extends AbpPackageCreateOrUpdateDto {
  name: string
  version: string
}

export interface AbpPackageUpdateDto extends AbpPackageCreateOrUpdateDto {
  concurrencyStamp: string
}

export interface AbpPackageGetPagedListInput extends AbpPagedAndSortedResultRequestDto {
  filter?: string
  name?: string
  note?: string
  version?: string
  description?: string
  forceUpdate?: boolean
  authors?: string
}

export interface AbpPackageGetLatestInput {
  name: string
  version?: string
}

/**
 * uni-app upload 适配器的包文件上传参数。
 * 后端 PackageBlobUploadDto.File 在这里由跨端的 filePath 表达，其余字段映射到 [FromForm]。
 */
export interface AbpPackageBlobUploadInput {
  filePath: string
  name: string
  size?: number
  summary?: string
  contentType?: string
  createdAt?: string
  updatedAt?: string
  license?: string
  authors?: string
}
