import { inject, injectable } from '@abp/core'
import { ABP_I18N } from '@abp/i18n'
import type { AbpI18nService } from '@abp/i18n'
import { ValidationEnum } from '../constants/validation.constants'
import type { ValidationMessageKey } from '../constants/validation.constants'
import type {
  AbpValidationField,
  AbpValidationFieldBetween,
  AbpValidationFieldContains,
  AbpValidationFieldDefineValidator,
  AbpValidationFieldLength,
  AbpValidationFieldMatch,
  AbpValidationFieldRange,
  AbpValidationFieldRegular,
  AbpValidationFieldValidator,
  AbpValidationFormRules,
  AbpValidationFormSchema,
  AbpValidationIssue,
  AbpValidationMessageArguments,
  AbpValidationModel,
  AbpValidationRule,
} from '../models/validation.models'
import {
  getValidationLength,
  isEmptyValidationValue,
  isValidCreditCardNumber,
  isValidEmail,
  isValidFullyQualifiedUrl,
  isValidPhoneNumber,
} from '../utils/validation.utils'

/**
 * ABP 表单验证服务。
 *
 * 负责创建本地化规则、校验单个值，并把字段规则适配为 Wot UI `wd-form` 可消费的 schema。
 * 表单验证触发时机由 `wd-form` / `wd-form-item` 的 `validate-trigger` 控制。
 */
@injectable()
export class AbpValidationService {
  public constructor(@inject(ABP_I18N) private readonly i18n: AbpI18nService) {}

  /**
   * 根据字段规则创建 wd-form schema。
   * 每个字段只返回首条错误；`isRequired` 供 wd-form-item 显示必填星号。
   */
  public createFormSchema<T extends object = AbpValidationModel>(
    fields: AbpValidationFormRules<T>,
  ): AbpValidationFormSchema
  public createFormSchema(fields: AbpValidationFormRules): AbpValidationFormSchema {
    const fieldEntries = Object.entries(fields)
    const requiredFields = new Set(
      fieldEntries
        .filter(([, rules]) => rules?.some((rule) => rule.required))
        .map(([field]) => field),
    )

    return {
      validate: async (model) => {
        const issues: AbpValidationIssue[] = []
        for (const [field, rules] of fieldEntries) {
          if (!rules || rules.length === 0) {
            continue
          }
          const message = await this.validateValue(model[field], rules, model)
          if (message) {
            issues.push({ path: [field], message })
          }
        }
        return issues
      },
      isRequired: (path) => {
        if (!Object.prototype.hasOwnProperty.call(fields, path)) {
          return undefined
        }
        return requiredFields.has(path)
      },
    }
  }

  /**
   * 校验单个值，返回首条错误文案；通过时返回 undefined。
   * 适用于不在 wd-form 内的轻量校验场景。
   */
  public async validateValue(
    value: unknown,
    rules: readonly AbpValidationRule[],
    model: AbpValidationModel = {},
  ): Promise<string | undefined> {
    const requiredRule = rules.find((rule) => rule.required)
    if (isEmptyValidationValue(value)) {
      return requiredRule?.message
    }

    for (const rule of rules) {
      if (rule.pattern) {
        if (typeof value !== 'string') {
          return rule.message
        }
        rule.pattern.lastIndex = 0
        if (!rule.pattern.test(value)) {
          return rule.message
        }
      }
      if (rule.validate) {
        let valid = false
        try {
          valid = await rule.validate(value, model)
        } catch {
          // 自定义校验器抛错时按校验失败处理，避免表单校验变成未处理异常。
          valid = false
        }
        if (!valid) {
          return rule.message
        }
      }
    }
    return undefined
  }

  /** 自定义校验器：返回 true 表示通过，支持异步。 */
  public defineValidator(field: AbpValidationFieldDefineValidator): AbpValidationRule[] {
    return [
      {
        required: field.required,
        message:
          field.message ??
          this.fieldMessage(field, ValidationEnum.FieldInvalid, ValidationEnum.ThisFieldIsInvalid),
        validate: field.validator,
      },
    ]
  }

  /** 校验当前值必须等于 matchValue。matchField 为对比字段的显示名称。 */
  public doNotMatch(field: AbpValidationFieldMatch): AbpValidationRule[] {
    return [
      {
        required: field.required,
        message: this.translate(ValidationEnum.DoNotMatch, [field.name, field.matchField]),
        validate: (value) => value === field.matchValue,
      },
    ]
  }

  public fieldDoNotValidCreditCardNumber(field: AbpValidationField = {}): AbpValidationRule[] {
    const message = this.fieldMessage(
      field,
      ValidationEnum.FieldDoNotValidCreditCardNumber,
      ValidationEnum.ThisFieldIsNotAValidCreditCardNumber,
    )
    return [{ message, validate: (value) => isValidCreditCardNumber(value) }]
  }

  public fieldDoNotValidEmailAddress(field: AbpValidationField = {}): AbpValidationRule[] {
    const message = this.fieldMessage(
      field,
      ValidationEnum.FieldDoNotValidEmailAddress,
      ValidationEnum.ThisFieldIsNotAValidEmailAddress,
    )
    return [{ message, validate: (value) => isValidEmail(value) }]
  }

  public fieldDoNotValidFullyQualifiedUrl(field: AbpValidationField = {}): AbpValidationRule[] {
    const message = this.fieldMessage(
      field,
      ValidationEnum.FieldDoNotValidFullyQualifiedUrl,
      ValidationEnum.ThisFieldIsNotAValidFullyQualifiedHttpHttpsOrFtpUrl,
    )
    return [{ message, validate: (value) => isValidFullyQualifiedUrl(value) }]
  }

  public fieldDoNotValidPhoneNumber(field: AbpValidationField = {}): AbpValidationRule[] {
    const message = this.fieldMessage(
      field,
      ValidationEnum.FieldDoNotValidPhoneNumber,
      ValidationEnum.ThisFieldIsNotAValidPhoneNumber,
    )
    return [{ message, validate: (value) => isValidPhoneNumber(value) }]
  }

  /** 自定义判定：validator 返回 true 表示值有效。 */
  public fieldInvalid(field: AbpValidationFieldValidator): AbpValidationRule[] {
    const message = this.fieldMessage(
      field,
      ValidationEnum.FieldInvalid,
      ValidationEnum.ThisFieldIsInvalid,
    )
    return [
      {
        required: field.required,
        message,
        validate: (value, model) => field.validator(value, model),
      },
    ]
  }

  /** 反向自定义判定：validator 返回 true 表示值无效。 */
  public fieldIsNotValid(field: AbpValidationFieldValidator): AbpValidationRule[] {
    const message = this.fieldMessage(
      field,
      ValidationEnum.FieldIsNotValid,
      ValidationEnum.ThisFieldIsNotValid,
    )
    return [
      {
        required: field.required,
        message,
        validate: (value, model) => !field.validator(value, model),
      },
    ]
  }

  public fieldMustBeBetween(field: AbpValidationFieldBetween): AbpValidationRule[] {
    const message = this.fieldMessage(
      field,
      ValidationEnum.FieldMustBeBetween,
      ValidationEnum.ThisFieldMustBeBetween,
      [field.start, field.end],
    )
    return [
      {
        message,
        validate: (value) => {
          if (typeof value !== 'number' && typeof value !== 'string') {
            return false
          }
          const numberValue = Number(value)
          return (
            Number.isFinite(numberValue) && numberValue >= field.start && numberValue <= field.end
          )
        },
      },
    ]
  }

  /** 兼容 vben5 中的拼写，实际行为与 fieldMustBeBetween 一致。 */
  public fieldMustBeetWeen(field: AbpValidationFieldBetween): AbpValidationRule[] {
    return this.fieldMustBeBetween(field)
  }

  public fieldMustBeStringOrArrayWithMaximumLength(
    field: AbpValidationFieldLength,
  ): AbpValidationRule[] {
    const message = this.fieldMessage(
      field,
      ValidationEnum.FieldMustBeStringOrArrayWithMaximumLength,
      ValidationEnum.ThisFieldMustBeAStringOrArrayTypeWithAMaximumLength,
      [field.length],
    )
    return [
      {
        message,
        validate: (value) => {
          const length = getValidationLength(value)
          return length !== undefined && length <= field.length
        },
      },
    ]
  }

  public fieldMustBeStringOrArrayWithMinimumLength(
    field: AbpValidationFieldLength,
  ): AbpValidationRule[] {
    const message = this.fieldMessage(
      field,
      ValidationEnum.FieldMustBeStringOrArrayWithMinimumLength,
      ValidationEnum.ThisFieldMustBeAStringOrArrayTypeWithAMinimumLength,
      [field.length],
    )
    return [
      {
        message,
        validate: (value) => {
          const length = getValidationLength(value)
          return length !== undefined && length >= field.length
        },
      },
    ]
  }

  public fieldMustBeStringWithMaximumLength(field: AbpValidationFieldLength): AbpValidationRule[] {
    const message = this.fieldMessage(
      field,
      ValidationEnum.FieldMustBeStringWithMaximumLength,
      ValidationEnum.ThisFieldMustBeAStringWithAMaximumLength,
      [field.length],
    )
    return [
      {
        message,
        validate: (value) => typeof value === 'string' && value.length <= field.length,
      },
    ]
  }

  public fieldMustBeStringWithMinimumLengthAndMaximumLength(
    field: AbpValidationFieldRange,
  ): AbpValidationRule[] {
    const message = this.fieldMessage(
      field,
      ValidationEnum.FieldMustBeStringWithMinimumLengthAndMaximumLength,
      ValidationEnum.ThisFieldMustBeAStringWithAMinimumLengthAndAMaximumLength,
      [field.maximum, field.minimum],
    )
    return [
      {
        message,
        validate: (value) =>
          typeof value === 'string' &&
          value.length >= field.minimum &&
          value.length <= field.maximum,
      },
    ]
  }

  public fieldMustMatchRegularExpression(field: AbpValidationFieldRegular): AbpValidationRule[] {
    const message = this.fieldMessage(
      field,
      ValidationEnum.FieldMustMatchRegularExpression,
      ValidationEnum.ThisFieldMustMatchTheRegularExpression,
      [field.expression],
    )
    return [{ message, pattern: new RegExp(field.expression) }]
  }

  /** value 为逗号分隔的允许扩展名，文件名必须是其中一种扩展名。 */
  public fieldOnlyAcceptsFilesExtensions(field: AbpValidationFieldContains): AbpValidationRule[] {
    const message = this.fieldMessage(
      field,
      ValidationEnum.FieldOnlyAcceptsFilesExtensions,
      ValidationEnum.ThisFieldOnlyAcceptsFilesWithTheFollowingExtensions,
      [field.value],
    )
    const accepted = field.value
      .split(',')
      .map((extension) => extension.trim().replace(/^\./, '').toLowerCase())
      .filter((extension) => extension.length > 0)

    return [
      {
        message,
        validate: (value) => {
          if (typeof value !== 'string') {
            return false
          }
          const normalized = value.trim().toLowerCase()
          const dotIndex = normalized.lastIndexOf('.')
          const extension = dotIndex >= 0 ? normalized.slice(dotIndex + 1) : normalized
          return accepted.includes(extension)
        },
      },
    ]
  }

  public fieldRequired(field: AbpValidationField = {}): AbpValidationRule[] {
    return [
      {
        required: true,
        message: this.fieldMessage(
          field,
          ValidationEnum.FieldRequired,
          ValidationEnum.ThisFieldIsRequired,
        ),
      },
    ]
  }

  public mapEnumValidMessage(enumName: string, args: AbpValidationMessageArguments = []): string {
    return this.translate(enumName, args)
  }

  private fieldMessage(
    field: AbpValidationField,
    explicitKey: ValidationMessageKey,
    implicitKey: ValidationMessageKey,
    args: AbpValidationMessageArguments = [],
  ): string {
    const name = field.name?.trim()
    if (!name) {
      return this.translate(implicitKey, args)
    }
    return this.translate(explicitKey, [name, ...args])
  }

  private translate(key: string, args: AbpValidationMessageArguments = []): string {
    return this.i18n.t(key, ...args)
  }
}
