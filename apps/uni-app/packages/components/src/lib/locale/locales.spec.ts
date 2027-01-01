import { describe, expect, it } from 'vitest'
import enMessages from './en.json'
import zhHansMessages from './zh-Hans.json'

describe('components locale messages', () => {
  it('defines the same CRUD keys in Chinese and English', () => {
    expect(Object.keys(zhHansMessages).toSorted()).toEqual(Object.keys(enMessages).toSorted())
    expect(zhHansMessages['components.previous']).toBe('上一页')
    expect(enMessages['components.previous']).toBe('Previous')
    expect(zhHansMessages['components.deleteSuccess']).toBe('删除成功')
    expect(enMessages['components.deleteSuccess']).toBe('Deleted')
  })
})
