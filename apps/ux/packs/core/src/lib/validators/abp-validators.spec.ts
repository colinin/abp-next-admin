import { describe, expect, it } from 'vitest'
import {
  AbpValidators,
  validateCreditCard,
  validateEmail,
  validateMinAge,
  validateRange,
  validateRequired,
  validateStringLength,
  validateUniqueCharacter,
  validateUrl,
  validateUsername,
} from '../../public-api'

describe('AbpValidators', () => {
  it('validates required values', () => {
    const required = validateRequired()
    expect(required('ABP')).toBeNull()
    expect(required(0)).toBeNull()
    expect(required(false)).toBeNull()
    expect(required('')).toEqual({ required: true })
    expect(required(null)).toEqual({ required: true })
    expect(validateRequired({ allowEmptyStrings: true })('')).toBeNull()
  })

  it('validates numeric ranges and string lengths', () => {
    const range = validateRange({ minimum: 2, maximum: 5 })
    expect(range(3)).toBeNull()
    expect(range(1)).toEqual({ range: { min: 2, max: 5 } })
    expect(range(9)).toEqual({ range: { min: 2, max: 5 } })
    expect(range('')).toBeNull()

    const length = validateStringLength({ minimumLength: 2, maximumLength: 4 })
    expect(length('abc')).toBeNull()
    expect(length('a')).toEqual({ minlength: { requiredLength: 2 } })
    expect(length('abcde')).toEqual({ maxlength: { requiredLength: 4 } })
    expect(length(null)).toBeNull()
  })

  it('validates age, credit cards and unique characters', () => {
    expect(validateMinAge({ age: 18 })('2010-01-01')).toEqual({ minAge: { age: 18 } })
    expect(validateMinAge({ age: 18 })('1990-01-01')).toBeNull()
    expect(validateMinAge()('not-a-date')).toEqual({ minAge: { age: 18 } })

    const card = validateCreditCard()
    expect(card('4111 1111 1111 1111')).toBeNull()
    expect(card('4111 1111 1111 1112')).toEqual({ creditCard: true })
    expect(card('')).toBeNull()

    const unique = validateUniqueCharacter()
    expect(unique('abc')).toBeNull()
    expect(unique('aba')).toEqual({ uniqueCharacter: true })
  })

  it('validates URLs, e-mail addresses and usernames', () => {
    const url = validateUrl()
    expect(url('https://abp.io/docs')).toBeNull()
    expect(url('ftp://files.example.com/a')).toBeNull()
    expect(url('javascript:alert(1)')).toEqual({ url: true })
    expect(url('not a url')).toEqual({ url: true })
    expect(url('')).toBeNull()

    const email = validateEmail()
    expect(email('dev@abp.io')).toBeNull()
    expect(email('dev@')).toEqual({ email: true })

    expect(validateUsername()('abp_2026')).toEqual({
      usernamePattern: { actualValue: 'abp_2026' },
    })
    expect(validateUsername({ pattern: /^[a-z_]+$/ })('abp_')).toBeNull()
  })

  it('exposes factories through AbpValidators', () => {
    expect(AbpValidators.required()('')).toEqual({ required: true })
    expect(AbpValidators.range({ minimum: 1 })(2)).toBeNull()
    expect(AbpValidators.emailAddress()('a@b.io')).toBeNull()
  })
})
