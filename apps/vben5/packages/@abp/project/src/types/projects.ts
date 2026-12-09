import type {
  AuditedEntityDto,
  PagedAndSortedResultRequestDto,
} from '@abp/core';

enum BuildStatus {
  Created = 0,
  Successed = 1,
  Building = 5,
  Failed = 10,
}

enum RepositoryType {
  Git = 0,
  Subversion = 1,
}

interface ProjectOptionDto {
  /** 选项键名 */
  key: string;
  /** 选项值 */
  value?: string;
}

interface ProjectDto extends AuditedEntityDto<string> {
  /** 构建错误信息 */
  buildError?: string;
  /** 构建时间 */
  buildTime?: string;
  /** 并发令牌 */
  concurrencyStamp: string;
  /** 项目名称 */
  name: string;
  /** 项目选项 */
  options: ProjectOptionDto[];
  /** 包图标地址 */
  packageIconUrl?: string;
  /** 包许可协议 */
  packageLicenseExpression?: string;
  /** 包项目地址 */
  packageProjectUrl?: string;
  /** 仓库类型 */
  repositoryType?: RepositoryType;
  /** 仓库地址 */
  repositoryUrl?: string;
  /** 构建状态 */
  status: BuildStatus;
  /** 是否允许构建 */
  canBuild?: boolean;
  /** 模板显示名称 */
  templateDisplayName?: string;
  /** 模板标识 */
  templateId: string;
  /** 模板名称 */
  templateName: string;
  /** 项目版本 */
  version: string;
}

interface CreateProjectDto {
  /** 项目名称 */
  name: string;
  /** 项目选项 */
  options: ProjectOptionDto[];
  /** 包图标地址 */
  packageIconUrl?: string;
  /** 包许可协议 */
  packageLicenseExpression?: string;
  /** 包项目地址 */
  packageProjectUrl?: string;
  /** 仓库类型 */
  repositoryType?: RepositoryType;
  /** 仓库地址 */
  repositoryUrl?: string;
  /** 模板标识 */
  templateId: string;
  /** 项目版本 */
  version: string;
}

interface UpdateProjectDto {
  /** 项目选项 */
  options: ProjectOptionDto[];
  /** 包图标地址 */
  packageIconUrl?: string;
  /** 包许可协议 */
  packageLicenseExpression?: string;
  /** 包项目地址 */
  packageProjectUrl?: string;
  /** 仓库类型 */
  repositoryType?: RepositoryType;
  /** 仓库地址 */
  repositoryUrl?: string;
  /** 项目版本 */
  version: string;
}

interface GetProjectPagedListInput extends PagedAndSortedResultRequestDto {
  /** 过滤条件 */
  filter?: string;
  /** 构建状态 */
  status?: BuildStatus;
  /** 模板标识 */
  templateId?: string;
}

interface ProjectBuildResultDto {
  /** 构建错误信息 */
  buildError?: string;
  /** 构建时间 */
  buildTime?: string;
  /** 构建状态 */
  status: BuildStatus;
  /** 是否构建成功 */
  success: boolean;
}

interface ProjectBuildInputDto {
  /** 构建时用户输入的模板参数 */
  parameters: Record<string, string>;
}

interface ProjectBuildLogDto {
  /** 创建时间 */
  creationTime: string;
  /** 日志标识 */
  id: number;
  /** 日志级别 */
  level: number;
  /** 日志内容 */
  message: string;
  /** 项目标识 */
  projectId: string;
}

interface ProjectViewGenerateDto {
  /** 实体名称 */
  entity: string;
  /** 是否覆盖已存在的文件 */
  force: boolean;
  /** 模块名称 */
  module: string;
  /** vben5 根目录 */
  outputPath: string;
  /** 远程接口地址 */
  url: string;
}

interface ProjectViewGenerateResultDto {
  /** 命令输出 */
  logs: string[];
}

interface ProjectItemDto {
  /** 是否为文件夹 */
  isFolder: boolean;
  /** 文件/文件夹名称 */
  name: string;
  /** 文件/文件夹路径 */
  path: string;
}

export { BuildStatus, RepositoryType };

export type {
  CreateProjectDto,
  GetProjectPagedListInput,
  ProjectBuildInputDto,
  ProjectBuildLogDto,
  ProjectBuildResultDto,
  ProjectDto,
  ProjectItemDto,
  ProjectOptionDto,
  ProjectViewGenerateDto,
  ProjectViewGenerateResultDto,
  UpdateProjectDto,
};
