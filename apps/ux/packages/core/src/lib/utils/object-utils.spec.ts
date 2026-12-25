import { describe, expect, it } from 'vitest'
import { deepEqual, deepMerge } from '../../public-api'

interface ExampleState {
  count: number
  profile: {
    name: string
    tags: string[]
  }
  updatedAt: Date
}

function createState(): ExampleState {
  return {
    count: 1,
    profile: { name: 'ABP', tags: ['core'] },
    updatedAt: new Date('2030-01-01T00:00:00.000Z'),
  }
}

describe('deepMerge', () => {
  it('merges plain objects recursively without mutating the target', () => {
    const target = createState()
    const merged = deepMerge(target, {
      profile: { name: 'ABP', tags: ['next'] },
      count: undefined,
    })

    expect(merged.profile.tags).toEqual(['next'])
    expect(merged.count).toBe(1)
    expect(merged.profile).not.toBe(target.profile)
    expect(target.profile.tags).toEqual(['core'])
  })

  it('replaces arrays and special objects, keeping target for null / undefined', () => {
    const target = createState()
    const updatedAt = new Date('2031-01-01T00:00:00.000Z')
    const merged = deepMerge(target, {
      updatedAt,
      profile: { tags: [] },
    })

    expect(merged.updatedAt).toBe(updatedAt)
    expect(merged.profile.tags).toEqual([])
  })
})

describe('deepEqual', () => {
  it('compares nested values, dates and regular expressions', () => {
    expect(deepEqual(createState(), createState())).toBe(true)
    expect(deepEqual(createState(), { ...createState(), count: 2 })).toBe(false)
    expect(deepEqual(new Date(1), new Date(1))).toBe(true)
    expect(deepEqual(/ab/gi, /ab/gi)).toBe(true)
    expect(deepEqual(/ab/g, /ab/i)).toBe(false)
    expect(deepEqual([1, { a: true }], [1, { a: true }])).toBe(true)
    expect(deepEqual({ a: undefined }, { b: undefined })).toBe(false)
  })
})
