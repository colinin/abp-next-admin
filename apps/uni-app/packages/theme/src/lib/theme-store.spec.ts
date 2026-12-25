import { afterEach, describe, expect, it, vi } from 'vitest'
import { createThemeStore } from './theme-store'

function stubUni(preference?: unknown) {
  const getStorageSync = vi.fn<(key: string) => unknown>(() => preference)
  const setStorageSync = vi.fn<(key: string, value: unknown) => void>()
  const getSystemInfoSync = vi.fn<() => { theme: 'light' | 'dark' }>(() => ({ theme: 'light' }))
  const onThemeChange = vi.fn<(callback: (result: { theme: 'light' | 'dark' }) => void) => void>()
  const setNavigationBarColor = vi.fn<(options: unknown) => void>()
  const setTabBarStyle = vi.fn<(options: unknown) => void>()
  const uniStub = {
    getStorageSync,
    setStorageSync,
    getSystemInfoSync,
    onThemeChange,
    setNavigationBarColor,
    setTabBarStyle,
  }
  vi.stubGlobal('uni', uniStub)
  return uniStub
}

describe('createThemeStore', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('initializes from storage, follows system theme and persists preference changes', () => {
    const uniStub = stubUni('dark')
    const store = createThemeStore()

    store.ensureThemeState()
    expect(store.themePreference.value).toBe('dark')
    expect(store.theme.value).toBe('dark')

    store.setThemePreference('system')
    expect(store.theme.value).toBe('light')
    expect(uniStub.setStorageSync).toHaveBeenCalledWith('abp.theme', 'system')

    store.registerSystemThemeListener()
    const onChange = uniStub.onThemeChange.mock.calls[0]?.[0]
    onChange?.({ theme: 'dark' })
    expect(store.theme.value).toBe('dark')
  })

  it('keeps state isolated between factory instances', () => {
    stubUni()
    const first = createThemeStore()
    const second = createThemeStore()

    first.ensureThemeState()
    second.ensureThemeState()
    first.setThemePreference('dark')

    expect(first.theme.value).toBe('dark')
    expect(second.themePreference.value).toBe('system')
    expect(second.theme.value).toBe('light')
  })
})
