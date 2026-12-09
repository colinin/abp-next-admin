import type {
  AuditedEntityDto,
  PagedAndSortedResultRequestDto,
} from '@abp/core';

enum TemplateOptionType {
  Empty = 0,
  Input = 1,
  Options = 2,
}

interface TemplateOptionDto {
  /** 选项的可选值, 多个值使用逗号分隔 */
  choices?: string;
  /** 选项的默认值 */
  defaultValue?: string;
  /** 选项描述 */
  description?: string;
  /** 选项完整键名 */
  fullKey?: string;
  /** 选项标识 */
  id: string;
  /** 选项键名 */
  key: string;
  /** 是否可选 */
  optional: boolean;
  /** 显示顺序 */
  sort: number;
  /** 选项类型 */
  type: TemplateOptionType;
}

interface TemplateDto extends AuditedEntityDto<string> {
  /** 并发令牌 */
  concurrencyStamp: string;
  /** 模板描述 */
  description?: string;
  /** 模板显示名称 */
  displayName: string;
  /** 是否启用 */
  enabled: boolean;
  /** 模板图标 */
  icon?: string;
  /** 自定义模板包路径 */
  packagePath?: string;
  /** 模板名称, 对应 dotnet new 的短名称 */
  name: string;
  /** 模板选项 */
  options: TemplateOptionDto[];
  /** 显示顺序 */
  sort: number;
  /** 模板版本 */
  version: string;
}

interface CreateUpdateTemplateOptionDto {
  /** 选项的可选值, 多个值使用逗号分隔 */
  choices?: string;
  /** 选项的默认值 */
  defaultValue?: string;
  /** 选项描述 */
  description?: string;
  /** 选项完整键名 */
  fullKey?: string;
  /** 选项键名 */
  key: string;
  /** 是否可选 */
  optional: boolean;
  /** 显示顺序 */
  sort: number;
  /** 选项类型 */
  type: TemplateOptionType;
}

interface CreateUpdateTemplateDto {
  /** 模板描述 */
  description?: string;
  /** 模板显示名称 */
  displayName: string;
  /** 是否启用 */
  enabled: boolean;
  /** 模板图标 */
  icon?: string;
  /** 自定义模板包路径 */
  packagePath?: string;
  /** 模板名称, 对应 dotnet new 的短名称 */
  name: string;
  /** 模板选项 */
  options: CreateUpdateTemplateOptionDto[];
  /** 显示顺序 */
  sort: number;
  /** 模板版本 */
  version: string;
}

interface GetTemplatePagedListInput extends PagedAndSortedResultRequestDto {
  /** 是否启用 */
  enabled?: boolean;
  /** 过滤条件 */
  filter?: string;
}

export { TemplateOptionType };

export type {
  CreateUpdateTemplateDto,
  CreateUpdateTemplateOptionDto,
  GetTemplatePagedListInput,
  TemplateDto,
  TemplateOptionDto,
};
