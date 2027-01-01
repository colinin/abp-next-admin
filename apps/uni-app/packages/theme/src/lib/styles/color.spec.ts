import { describe, expect, it } from 'vitest'
import {
  darkThemeVars,
  getThemeColorVars,
  lightThemeVars,
  THEME_COLOR_PRESETS,
} from '../../public-api'

describe('theme color', () => {
  it('provides six preset colors', () => {
    expect(THEME_COLOR_PRESETS).toHaveLength(6)
    expect(new Set(THEME_COLOR_PRESETS.map(({ id }) => id)).size).toBe(6)
    expect(new Set(THEME_COLOR_PRESETS.map(({ color }) => color)).size).toBe(6)
  })

  it('uses the Wot palette for preset colors and reverses it in dark mode', () => {
    expect(getThemeColorVars('#1C64FD', 'light')).toMatchObject({
      primary1: '#F5F8FF',
      primary2: '#E5EDFF',
      primary3: '#B8CFFF',
      primary4: '#7CA4FF',
      primary5: '#4480FF',
      primary6: '#1C64FD',
      primary7: '#164ED1',
      primary8: '#1341AD',
      primary9: '#0F3285',
      primary10: '#0A235C',
    })
    expect(getThemeColorVars('#1C64FD', 'dark')).toMatchObject({
      primary1: '#0A235C',
      primary5: '#1C64FD',
      primary6: '#4480FF',
      primary10: '#F5F8FF',
    })
  })

  it('only generates vars for preset colors', () => {
    expect(getThemeColorVars('#AABBCC', 'light')).toBeUndefined()
    expect(getThemeColorVars('not-a-color', 'dark')).toBeUndefined()
  })

  it('tints the whole neutral palette for light and dark modes', () => {
    const light = getThemeColorVars('#12B886', 'light')
    const dark = getThemeColorVars('#12B886', 'dark')

    expect(light?.filledBottom).not.toBe(lightThemeVars.filledBottom)
    expect(light?.filledOppo).not.toBe(lightThemeVars.filledOppo)
    expect(light?.textMain).not.toBe(lightThemeVars.textMain)
    expect(light?.borderMain).not.toBe(lightThemeVars.borderMain)
    expect(light?.dividerMain).toMatch(/^#[0-9A-F]{6}14$/)
    expect(dark?.filledBottom).not.toBe(darkThemeVars.filledBottom)
    expect(dark?.textMain).not.toBe(darkThemeVars.textMain)
    expect(dark?.borderMain).not.toBe(darkThemeVars.borderMain)
    expect(dark?.dividerLight).toMatch(/^#[0-9A-F]{6}0A$/)
  })
})
