import type { AbpRawResponse } from '../models/http.models'

export type UnknownRecord = Record<string, unknown>

export function isRecord(value: unknown): value is UnknownRecord {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

/** 先精确读取字段，再以大小写不敏感方式查找；兼容 ABP 的 JSON 命名策略。 */
export function readField(record: UnknownRecord, name: string): unknown {
  if (Object.prototype.hasOwnProperty.call(record, name)) {
    return record[name]
  }
  const expected = name.toLowerCase()
  for (const [key, value] of Object.entries(record)) {
    if (key.toLowerCase() === expected) {
      return value
    }
  }
  return undefined
}

export function readHeader(response: AbpRawResponse, name: string): unknown {
  return isRecord(response.header) ? readField(response.header, name) : undefined
}

export function isTrueHeader(value: unknown): boolean {
  return value === true || (typeof value === 'string' && value.trim().toLowerCase() === 'true')
}

/** 把响应体解码成对象；支持已解析对象和 JSON 字符串。 */
export function decodeBody(data: unknown): UnknownRecord | undefined {
  let value = data
  if (typeof value === 'string') {
    try {
      value = JSON.parse(value) as unknown
    } catch {
      return undefined
    }
  }
  return isRecord(value) ? value : undefined
}

export function optionalText(value: unknown): string | null | undefined {
  if (typeof value === 'string' || value === null) {
    return value
  }
  return undefined
}

export function optionalRecord(value: unknown): UnknownRecord | null | undefined {
  if (isRecord(value) || value === null) {
    return value
  }
  return undefined
}
