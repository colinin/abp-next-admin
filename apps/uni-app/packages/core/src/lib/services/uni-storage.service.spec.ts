import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { UniStorageService } from '../../public-api'

describe('UniStorageService', () => {
  let values: Map<string, unknown>
  let storage: UniStorageService

  beforeEach(() => {
    values = new Map<string, unknown>()
    vi.stubGlobal('uni', {
      getStorageSync: (key: string) => (values.has(key) ? values.get(key) : ''),
      setStorageSync: (key: string, value: unknown) => {
        values.set(key, value)
      },
      removeStorageSync: (key: string) => {
        values.delete(key)
      },
      clearStorageSync: () => {
        values.clear()
      },
      getStorageInfoSync: () => ({
        keys: [...values.keys()],
        currentSize: 0,
        limitSize: 0,
      }),
    })
    storage = new UniStorageService()
  })

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('reads, writes, enumerates and removes values', () => {
    const profile = { name: 'abp', roles: ['admin'] }
    storage.write('profile', profile)

    expect(storage.read<typeof profile>('profile')).toEqual(profile)
    expect(storage.has('profile')).toBe(true)
    expect(storage.keys()).toEqual(['profile'])

    storage.remove('profile')
    expect(storage.read('profile')).toBeUndefined()
    expect(storage.has('profile')).toBe(false)
  })

  it('distinguishes a stored empty string from a missing key', () => {
    storage.write('empty', '')

    expect(storage.read<string>('empty')).toBe('')
    expect(storage.read('missing')).toBeUndefined()
  })

  it('clears all values', () => {
    storage.write('a', 1)
    storage.write('b', 2)
    storage.clear()

    expect(storage.keys()).toEqual([])
    expect(storage.read('a')).toBeUndefined()
  })
})
