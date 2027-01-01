export function noop(): void {
  // Intentionally empty: a shared stable callback.
}

export function isUndefinedOrEmptyString(value: unknown): value is '' | undefined {
  return value === undefined || value === ''
}

export function isNullOrUndefined(value: unknown): value is null | undefined {
  return value === null || value === undefined
}

export function isNullOrEmpty(value: unknown): value is null | undefined | '' {
  return value === null || value === undefined || value === ''
}

export function exists<T>(value: T | null | undefined): value is T {
  return value !== null && value !== undefined
}

export function isPlainObject(value: unknown): value is Record<string, unknown> {
  if (typeof value !== 'object' || value === null) {
    return false
  }
  const prototype: unknown = Object.getPrototypeOf(value)
  return prototype === Object.prototype || prototype === null
}

export function checkHasProp(object: object, key: PropertyKey): boolean {
  return Object.prototype.hasOwnProperty.call(object, key)
}
