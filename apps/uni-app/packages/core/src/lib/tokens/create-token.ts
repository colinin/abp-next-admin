import type { InjectionToken } from 'tsyringe'

/**
 * 创建带类型的全局 Token。
 * 使用 Symbol.for 让同一 description 在重复加载模块时仍指向同一个标识。
 */
export function createToken<T>(description: string): InjectionToken<T> {
  const name = description.trim()
  if (!name) {
    throw new Error('[abp] A token description must not be empty.')
  }
  return Symbol.for(`abp:${name}`)
}
