const EMAIL_PATTERN = /^\w+((-\w+)|(\.\w+))*@[A-Z0-9]+((\.|-)[A-Z0-9]+)*\.[A-Z0-9]+$/i
const PHONE_PATTERN = /^(?:13\d|14[57]|15\d|17\d|18\d|19\d)\d{8}$/
const URL_PATTERN =
  /^(?:https?|ftp):\/\/(?:localhost|(?:[a-z0-9](?:[a-z0-9-]*[a-z0-9])?\.)+[a-z]{2,}|(?:\d{1,3}\.){3}\d{1,3})(?::\d+)?(?:[/?#][^\s]*)?$/i

export function isEmptyValidationValue(value: unknown): boolean {
  if (value === undefined || value === null) {
    return true
  }
  if (typeof value === 'string') {
    return value.trim().length === 0
  }
  return Array.isArray(value) && value.length === 0
}

export function getValidationLength(value: unknown): number | undefined {
  if (typeof value === 'string' || Array.isArray(value)) {
    return value.length
  }
  return undefined
}

export function isValidEmail(value: unknown): boolean {
  return typeof value === 'string' && EMAIL_PATTERN.test(value.trim())
}

export function isValidPhoneNumber(value: unknown): boolean {
  return typeof value === 'string' && PHONE_PATTERN.test(value.trim())
}

export function isValidCreditCardNumber(value: unknown): boolean {
  if (typeof value !== 'string') {
    return false
  }
  const digits = value.replace(/[\s-]/g, '')
  if (!/^\d{13,19}$/.test(digits)) {
    return false
  }
  let sum = 0
  let doubleDigit = false
  for (let index = digits.length - 1; index >= 0; index -= 1) {
    let digit = Number(digits.charAt(index))
    if (doubleDigit) {
      digit *= 2
      if (digit > 9) {
        digit -= 9
      }
    }
    sum += digit
    doubleDigit = !doubleDigit
  }
  return sum % 10 === 0
}

export function isValidFullyQualifiedUrl(value: unknown): boolean {
  return typeof value === 'string' && URL_PATTERN.test(value.trim())
}
