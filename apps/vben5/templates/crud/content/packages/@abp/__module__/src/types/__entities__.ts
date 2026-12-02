import type {
  AuditedEntityDto,
  PagedAndSortedResultRequestDto,
} from '@abp/core';

/** __EntityTitle__ */
interface __Entity__Dto extends AuditedEntityDto<string> {
  /** 描述 */
  description?: string;
  /** 是否启用 */
  enabled: boolean;
  /** 名称 */
  name: string;
}

/** 新增/更新__EntityTitle__ */
interface CreateUpdate__Entity__Dto {
  /** 描述 */
  description?: string;
  /** 是否启用 */
  enabled: boolean;
  /** 名称 */
  name: string;
}

/** 查询__EntityTitle__列表 */
interface Get__Entity__PagedListInput extends PagedAndSortedResultRequestDto {
  /** 是否启用 */
  enabled?: boolean;
  /** 过滤条件 */
  filter?: string;
}

export type { __Entity__Dto, CreateUpdate__Entity__Dto, Get__Entity__PagedListInput };
