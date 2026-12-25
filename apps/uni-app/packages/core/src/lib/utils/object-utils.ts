import type { AbpDeepPartial } from '../models/utility.models'
import { isPlainObject } from './common-utils'

function mergeValues(target: unknown, source: unknown): unknown {
  if (isPlainObject(target) && isPlainObject(source)) {
    const merged: Record<string, unknown> = { ...target }
    for (const [key, sourceValue] of Object.entries(source)) {
      merged[key] = key in target ? mergeValues(target[key], sourceValue) : sourceValue
    }
    return merged
  }
  return source === undefined || source === null ? target : source
}

/** 递归合并普通对象；数组与特殊对象整值替换，undefined / null 保留目标原值，不修改入参。 */
export function deepMerge<T extends object>(target: T, source: AbpDeepPartial<T>): T {
  // oxlint-disable-next-line typescript/no-unsafe-type-assertion -- recursive merge preserves T's shape.
  return mergeValues(target, source) as T
}

/** 深度相等比较，支持 Date、RegExp、数组与普通对象。 */
export function deepEqual(left: unknown, right: unknown): boolean {
  if (Object.is(left, right)) {
    return true
  }
  if (left instanceof Date && right instanceof Date) {
    return left.getTime() === right.getTime()
  }
  if (left instanceof RegExp && right instanceof RegExp) {
    return left.source === right.source && left.flags === right.flags
  }
  if (Array.isArray(left) && Array.isArray(right)) {
    return (
      left.length === right.length && left.every((item, index) => deepEqual(item, right[index]))
    )
  }
  if (isPlainObject(left) && isPlainObject(right)) {
    const leftKeys = Object.keys(left)
    const rightKeys = Object.keys(right)
    return (
      leftKeys.length === rightKeys.length &&
      leftKeys.every((key) => checkKeyDeepEqual(left, right, key))
    )
  }
  return false
}

function checkKeyDeepEqual(
  left: Record<string, unknown>,
  right: Record<string, unknown>,
  key: string,
): boolean {
  return Object.prototype.hasOwnProperty.call(right, key) && deepEqual(left[key], right[key])
}
