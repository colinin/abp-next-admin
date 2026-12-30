import type { PagedResultDto } from '@abp/core'

/** 排序方向：1 升序、-1 降序、0 重置。 */
export type AbpCrudSortDirection = -1 | 0 | 1

/** 通用列表分页查询参数。 */
export interface AbpCrudListQuery {
  /** 搜索关键字。 */
  filter?: string
  /** 排序表达式，不排序时不传。 */
  sorting?: string
  /** 跳过条数。 */
  skipCount: number
  /** 最大返回条数。 */
  maxResultCount: number
}

/** 排序字段下拉选项。 */
export interface AbpCrudSortOption<TSortField extends string = string> {
  /** 显示文本。 */
  label: string
  /** 后端排序字段。 */
  value: TSortField
}

/** 默认表单支持的字段类型。 */
export type AbpCrudFormFieldType = 'password' | 'switch' | 'text' | 'textarea'

/** 默认表单字段配置。 */
export interface AbpCrudFormField {
  /** 表单字段名。 */
  prop: string
  /** 字段标题。 */
  title: string
  /** 输入类型。 */
  type?: AbpCrudFormFieldType
  placeholder?: string
  clearable?: boolean
  compact?: boolean
  alignRight?: boolean
  /** 是否显示，支持按表单数据动态判断。 */
  visible?: boolean | ((form: Record<string, any>) => boolean)
}

/** 通用 toast 接口。 */
export interface AbpCrudToast {
  success(options: { msg: string }): void
  error(options: { msg: string }): void
}

/** 带普通提示与警告提示的 toast。 */
export interface AbpCrudNotifyToast extends AbpCrudToast {
  info(options: { msg: string }): void
  warning(options: { msg: string }): void
}

/** 确认弹窗文案。 */
export interface AbpCrudConfirmOptions {
  title?: string
  message: string
  confirmText?: string
  cancelText?: string
}

/** Wot 确认对话框参数。 */
export interface AbpCrudConfirmDialogOptions {
  title?: string
  msg: string
  confirmButtonText?: string
  cancelButtonText?: string
}

/** 确认对话框接口。 */
export interface AbpCrudDialog {
  confirm(options: AbpCrudConfirmDialogOptions): Promise<{ action: string }>
}

/** 输入对话框参数。 */
export interface AbpCrudPromptOptions {
  title?: string
  msg?: string
  inputProps?: Record<string, unknown>
  confirmButtonText?: string
  cancelButtonText?: string
}

/** 输入对话框结果。 */
export interface AbpCrudPromptResult {
  action: string
  value?: string | number
}

/** 带输入框的对话框。 */
/** 带输入框的对话框。 */
export interface AbpCrudActionDialog extends AbpCrudDialog {
  prompt(options: AbpCrudPromptOptions): Promise<AbpCrudPromptResult>
}

/** 条目操作面板中的一项操作。 */
export interface AbpCrudItemAction {
  key: string
  name: string
  color?: string
}

export type AbpCrudPageResult<TItem> = Pick<PagedResultDto<TItem>, 'items' | 'totalCount'>
