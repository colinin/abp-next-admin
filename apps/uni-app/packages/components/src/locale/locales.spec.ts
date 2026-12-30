import { describe, expect, it } from 'vitest'
import enMessages from './en.json'
import zhHansMessages from './zh-Hans.json'

describe('components locale messages', () => {
  it('defines the same CRUD keys in Chinese and English', () => {
    expect(Object.keys(zhHansMessages).toSorted()).toEqual(Object.keys(enMessages).toSorted())
    expect(zhHansMessages['components.crud.previous']).toBe('上一页')
    expect(enMessages['components.crud.previous']).toBe('Previous')
    expect(zhHansMessages['components.crud.deleteSuccess']).toBe('删除成功')
    expect(enMessages['components.crud.deleteSuccess']).toBe('Deleted')
  })
})
