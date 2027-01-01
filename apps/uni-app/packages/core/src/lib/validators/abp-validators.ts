import { isNullOrEmpty } from '../utils/common-utils'

/** 与 UI 框架无关的校验函数：返回错误对象表示失败，null 表示通过。 */
export type AbpValidatableValue = string | number | boolean | bigint | Date | null | undefined

export type AbpValidator<T = AbpValidatableValue, TError = object> = (value: T) => TError | null

export interface MinAgeOptions {
  age?: number
}

export interface MinAgeError {
  minAge: { age: number }
}

export function validateMinAge({ age = 18 }: MinAgeOptions = {}): AbpValidator<
  AbpValidatableValue,
  MinAgeError
> {
  return (value) => {
    if (isNullOrEmpty(value)) {
      return null
    }
    const date = new Date(String(value))
    if (Number.isNaN(date.getTime())) {
      return { minAge: { age } }
    }
    const limit = new Date()
    limit.setFullYear(limit.getFullYear() - age)
    limit.setHours(23, 59, 59, 999)
    return date.getTime() <= limit.getTime() ? null : { minAge: { age } }
  }
}

export interface CreditCardError {
  creditCard: true
}

export function validateCreditCard(): AbpValidator<AbpValidatableValue, CreditCardError> {
  return (value) => {
    if (isNullOrEmpty(value)) {
      return null
    }
    return isValidCreditCard(String(value)) ? null : { creditCard: true }
  }
}

function isValidCreditCard(value: string): boolean {
  const digits = value.replace(/[ -]/g, '')
  if (!/^[0-9]{13,19}$/.test(digits)) {
    return false
  }
  let checksum = 0
  let multiplier = 1
  for (let index = digits.length - 1; index >= 0; index--) {
    const digit = Number(digits[index]) * multiplier
    checksum += (digit % 10) + Math.trunc(digit / 10)
    multiplier = (multiplier * 2) % 3
  }
  return checksum % 10 === 0
}

export interface RangeOptions {
  minimum?: number
  maximum?: number
}

export interface RangeError {
  range: { min: number; max: number }
}

export function validateRange({ minimum = 0, maximum = Infinity }: RangeOptions = {}): AbpValidator<
  AbpValidatableValue,
  RangeError
> {
  return (value) => {
    if (isNullOrEmpty(value)) {
      return null
    }
    const numeric = Number(value)
    return numeric < minimum || numeric > maximum ? { range: { min: minimum, max: maximum } } : null
  }
}

export interface RequiredOptions {
  allowEmptyStrings?: boolean
}

export interface RequiredError {
  required: true
}

export function validateRequired({ allowEmptyStrings }: RequiredOptions = {}): AbpValidator<
  AbpValidatableValue,
  RequiredError
> {
  return (value) => {
    if (value || value === 0 || value === false) {
      return null
    }
    if (allowEmptyStrings && value === '') {
      return null
    }
    return { required: true }
  }
}

export interface StringLengthOptions {
  minimumLength?: number
  maximumLength?: number
}

export interface StringLengthError {
  minlength?: { requiredLength: number }
  maxlength?: { requiredLength: number }
}

export function validateStringLength({
  minimumLength = 0,
  maximumLength = Infinity,
}: StringLengthOptions = {}): AbpValidator<AbpValidatableValue, StringLengthError> {
  return (value) => {
    if (isNullOrEmpty(value)) {
      return null
    }
    const text = String(value)
    if (text.length < minimumLength) {
      return { minlength: { requiredLength: minimumLength } }
    }
    if (text.length > maximumLength) {
      return { maxlength: { requiredLength: maximumLength } }
    }
    return null
  }
}

export interface UniqueCharacterError {
  uniqueCharacter: true
}

export function validateUniqueCharacter(): AbpValidator<AbpValidatableValue, UniqueCharacterError> {
  return (value) => {
    if (isNullOrEmpty(value)) {
      return null
    }
    const text = String(value)
    return new Set(text.split('')).size === text.length ? null : { uniqueCharacter: true }
  }
}

export interface UrlError {
  url: true
}

export function validateUrl(): AbpValidator<AbpValidatableValue, UrlError> {
  return (value) => {
    if (isNullOrEmpty(value)) {
      return null
    }
    try {
      const url = new URL(String(value))
      return ['http:', 'https:', 'ftp:'].includes(url.protocol) && Boolean(url.host)
        ? null
        : { url: true }
    } catch {
      return { url: true }
    }
  }
}

export interface UsernameOptions {
  pattern?: RegExp
}

export interface UsernamePatternError {
  usernamePattern: { actualValue: AbpValidatableValue }
}

const ALPHANUMERIC = /^[a-zA-Z0-9]+$/

export function validateUsername({ pattern = ALPHANUMERIC }: UsernameOptions = {}): AbpValidator<
  AbpValidatableValue,
  UsernamePatternError
> {
  return (value) => {
    if (isNullOrEmpty(value)) {
      return null
    }
    const testPattern = new RegExp(pattern.source, pattern.flags.replace('g', ''))
    return testPattern.test(String(value)) ? null : { usernamePattern: { actualValue: value } }
  }
}

export interface EmailError {
  email: true
}

export function validateEmail(): AbpValidator<AbpValidatableValue, EmailError> {
  return (value) => {
    if (isNullOrEmpty(value)) {
      return null
    }
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(value)) ? null : { email: true }
  }
}

export const AbpValidators = {
  creditCard: validateCreditCard,
  emailAddress: validateEmail,
  minAge: validateMinAge,
  range: validateRange,
  required: validateRequired,
  stringLength: validateStringLength,
  url: validateUrl,
  username: validateUsername,
  uniqueCharacter: validateUniqueCharacter,
} as const
