/**
 * 校验文案的 i18n key。服务根据这些 key 从 @abp/validation 内置语言包读取文案。
 */
export const ValidationEnum = {
  DoNotMatch: 'validation.doNotMatch',
  FieldDoNotValidCreditCardNumber: 'validation.fieldDoNotValidCreditCardNumber',
  FieldDoNotValidEmailAddress: 'validation.fieldDoNotValidEmailAddress',
  FieldDoNotValidFullyQualifiedUrl: 'validation.fieldDoNotValidFullyQualifiedUrl',
  FieldDoNotValidPhoneNumber: 'validation.fieldDoNotValidPhoneNumber',
  FieldInvalid: 'validation.fieldInvalid',
  FieldIsNotValid: 'validation.fieldIsNotValid',
  FieldMustBeBetween: 'validation.fieldMustBeBetween',
  FieldMustBeStringOrArrayWithMaximumLength: 'validation.fieldMustBeStringOrArrayWithMaximumLength',
  FieldMustBeStringOrArrayWithMinimumLength: 'validation.fieldMustBeStringOrArrayWithMinimumLength',
  FieldMustBeStringWithMaximumLength: 'validation.fieldMustBeStringWithMaximumLength',
  FieldMustBeStringWithMinimumLengthAndMaximumLength:
    'validation.fieldMustBeStringWithMinimumLengthAndMaximumLength',
  FieldMustMatchRegularExpression: 'validation.fieldMustMatchRegularExpression',
  FieldOnlyAcceptsFilesExtensions: 'validation.fieldOnlyAcceptsFilesExtensions',
  FieldRequired: 'validation.fieldRequired',
  ThisFieldIsInvalid: 'validation.thisFieldIsInvalid',
  ThisFieldIsNotAValidCreditCardNumber: 'validation.thisFieldIsNotAValidCreditCardNumber',
  ThisFieldIsNotAValidEmailAddress: 'validation.thisFieldIsNotAValidEmailAddress',
  ThisFieldIsNotAValidFullyQualifiedHttpHttpsOrFtpUrl:
    'validation.thisFieldIsNotAValidFullyQualifiedHttpHttpsOrFtpUrl',
  ThisFieldIsNotAValidPhoneNumber: 'validation.thisFieldIsNotAValidPhoneNumber',
  ThisFieldIsNotValid: 'validation.thisFieldIsNotValid',
  ThisFieldIsRequired: 'validation.thisFieldIsRequired',
  ThisFieldMustBeAStringOrArrayTypeWithAMaximumLength:
    'validation.thisFieldMustBeAStringOrArrayTypeWithAMaximumLength',
  ThisFieldMustBeAStringOrArrayTypeWithAMinimumLength:
    'validation.thisFieldMustBeAStringOrArrayTypeWithAMinimumLength',
  ThisFieldMustBeAStringWithAMaximumLength: 'validation.thisFieldMustBeAStringWithAMaximumLength',
  ThisFieldMustBeAStringWithAMinimumLengthAndAMaximumLength:
    'validation.thisFieldMustBeAStringWithAMinimumLengthAndAMaximumLength',
  ThisFieldMustBeBetween: 'validation.thisFieldMustBeBetween',
  ThisFieldMustMatchTheRegularExpression: 'validation.thisFieldMustMatchTheRegularExpression',
  ThisFieldOnlyAcceptsFilesWithTheFollowingExtensions:
    'validation.thisFieldOnlyAcceptsFilesWithTheFollowingExtensions',
} as const

export type ValidationMessageKey = (typeof ValidationEnum)[keyof typeof ValidationEnum]
