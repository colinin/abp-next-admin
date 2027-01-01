export type AbpValidationMessageArgument = string | number
export type AbpValidationMessageArguments = readonly AbpValidationMessageArgument[]
export type AbpValidationModel = Record<string, unknown>

/** 验证规则由验证服务保持本地化，表单适配层只负责执行规则。 */
export interface AbpValidationRule {
  readonly message: string
  readonly required?: boolean
  readonly pattern?: RegExp
  readonly validate?: (value: unknown, model: AbpValidationModel) => boolean | Promise<boolean>
}

export interface AbpValidationIssue {
  path: Array<string | number>
  message: string
}

/**
 * 与 Wot UI wd-form 的 FormSchema 结构兼容。
 * 服务只校验传入的字段规则，wd-form 负责展示错误并标出必填项。
 */
export interface AbpValidationFormSchema {
  validate(model: AbpValidationModel): Promise<AbpValidationIssue[]>
  isRequired(path: string): boolean | undefined
}

export type AbpValidationFormRules<T extends object = AbpValidationModel> = {
  readonly [K in keyof T]?: readonly AbpValidationRule[]
}

export interface AbpValidationField {
  /** 已本地化的字段名称，用于生成“xx不能为空”等校验文案。 */
  name?: string
}

export interface AbpValidationFieldRequired extends AbpValidationField {
  required?: boolean
}

export interface AbpValidationFieldBetween extends AbpValidationField {
  start: number
  end: number
}

export interface AbpValidationFieldLength extends AbpValidationField {
  length: number
}

export interface AbpValidationFieldRange extends AbpValidationField {
  minimum: number
  maximum: number
}

export interface AbpValidationFieldRegular extends AbpValidationField {
  expression: string
}

export interface AbpValidationFieldMatch extends AbpValidationFieldRequired {
  matchField: string
  matchValue: string
  name: string
}

export interface AbpValidationFieldContains extends AbpValidationField {
  /** 允许的扩展名列表，使用逗号分隔，例如 png,jpg。 */
  value: string
}

export interface AbpValidationFieldValidator extends AbpValidationFieldRequired {
  validator: (value: unknown, model: AbpValidationModel) => boolean
}

export interface AbpValidationFieldDefineValidator extends AbpValidationFieldRequired {
  message?: string
  validator: (value: unknown, model: AbpValidationModel) => boolean | Promise<boolean>
}
