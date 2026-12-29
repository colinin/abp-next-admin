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

  it('replaces default theme vars and derives native colors from custom vars', () => {
    const uniStub = stubUni()
    const light = { filledBottom: '#ffffff' }
    const dark = {
      filledBottom: '#000000',
      filledOppo: '#111111',
      textAuxiliary: '#777777',
      primary6: '#ff0000',
    }
    const store = createThemeStore({ light, dark })

    expect(store.themeVars.value).toBe(light)

    store.setThemePreference('dark')
    expect(store.themeVars.value).toBe(dark)

    store.syncNativeTheme()
    expect(uniStub.setNavigationBarColor).toHaveBeenLastCalledWith(
      expect.objectContaining({ backgroundColor: '#000000' }),
    )
    expect(uniStub.setTabBarStyle).toHaveBeenLastCalledWith(
      expect.objectContaining({
        color: '#777777',
        selectedColor: '#ff0000',
        backgroundColor: '#111111',
      }),
    )
  })

  it('uses Wot UI default colors for the built-in themes', () => {
    const uniStub = stubUni()
    const store = createThemeStore()

    expect(store.themeVars.value).toMatchObject({
      filledBottom: '#F7F8FA',
      filledOppo: '#FFFFFF',
      textMain: '#1D1F29',
      textAuxiliary: '#868A9C',
      borderLight: '#F2F3F5',
      dividerMain: '#00000014',
    })
    store.syncNativeTheme()
    expect(uniStub.setNavigationBarColor).toHaveBeenLastCalledWith(
      expect.objectContaining({ backgroundColor: '#F7F8FA' }),
    )
    expect(uniStub.setTabBarStyle).toHaveBeenLastCalledWith(
      expect.objectContaining({
        color: '#868A9C',
        selectedColor: '#1C64FD',
        backgroundColor: '#FFFFFF',
      }),
    )

    store.setThemePreference('dark')
    expect(store.themeVars.value).toMatchObject({
      filledBottom: '#1D1F29',
      filledOppo: '#000000',
      textMain: '#F7F8FA',
      textAuxiliary: '#A9ACB8',
      borderLight: '#272B3B',
      dividerMain: '#FFFFFF14',
    })
    store.syncNativeTheme()
    expect(uniStub.setNavigationBarColor).toHaveBeenLastCalledWith(
      expect.objectContaining({ backgroundColor: '#1D1F29' }),
    )
    expect(uniStub.setTabBarStyle).toHaveBeenLastCalledWith(
      expect.objectContaining({
        color: '#A9ACB8',
        selectedColor: '#4480FF',
        backgroundColor: '#000000',
      }),
    )
  })
})
