import type { ConfigProviderThemeVars } from '@wot-ui/ui/components/wd-config-provider/theme-vars'
import type { ThemeMode } from '../models/theme.models'
import { darkThemeVars } from './dark'
import { lightThemeVars } from './light'

export const DEFAULT_THEME_COLOR = '#1C64FD'

export const THEME_COLOR_PRESETS = [
  { id: 'blue', color: '#1C64FD' },
  { id: 'cyan', color: '#1CB2FD' },
  { id: 'green', color: '#12B886' },
  { id: 'orange', color: '#F57F00' },
  { id: 'red', color: '#F14646' },
  { id: 'purple', color: '#AE3EC9' },
] as const

export type AbpThemeColorPresetId = (typeof THEME_COLOR_PRESETS)[number]['id']

type ThemePrimaryVarName =
  | 'primary1'
  | 'primary2'
  | 'primary3'
  | 'primary4'
  | 'primary5'
  | 'primary6'
  | 'primary7'
  | 'primary8'
  | 'primary9'
  | 'primary10'

type ThemeNeutralVarName =
  | 'filledBottom'
  | 'filledContent'
  | 'filledOppo'
  | 'filledStrong'
  | 'textMain'
  | 'textSecondary'
  | 'textAuxiliary'
  | 'textDisabled'
  | 'textPlaceholder'
  | 'borderMain'
  | 'borderLight'
  | 'borderStrong'
  | 'dividerMain'
  | 'dividerLight'

export type AbpThemeColorVars = Pick<
  ConfigProviderThemeVars,
  ThemePrimaryVarName | ThemeNeutralVarName
>

const WOT_COLOR_PRIMARY_SCALES: Record<AbpThemeColorPresetId, readonly string[]> = {
  blue: [
    '#F5F8FF',
    '#E5EDFF',
    '#B8CFFF',
    '#7CA4FF',
    '#4480FF',
    '#1C64FD',
    '#164ED1',
    '#1341AD',
    '#0F3285',
    '#0A235C',
  ],
  cyan: [
    '#E8FBFF',
    '#BFF2FF',
    '#96E7FF',
    '#6ED8FF',
    '#45C7FF',
    '#1CB2FD',
    '#0D8CD6',
    '#026AB0',
    '#004E8A',
    '#003563',
  ],
  green: [
    '#F3FBF9',
    '#E7F8F3',
    '#B8EADB',
    '#88DBC3',
    '#59CDAA',
    '#12B886',
    '#0F956C',
    '#0B6F51',
    '#074A36',
    '#04251B',
  ],
  orange: [
    '#FFF6EB',
    '#FFE8CC',
    '#FFD8A8',
    '#FFC078',
    '#FFA94D',
    '#F57F00',
    '#D05706',
    '#A94605',
    '#813604',
    '#592503',
  ],
  red: [
    '#FFF5F5',
    '#FFE3E3',
    '#FFC9C9',
    '#FFA8A8',
    '#FB7C7C',
    '#F14646',
    '#DC2C2C',
    '#BC2626',
    '#A01515',
    '#790909',
  ],
  purple: [
    '#FBF6FD',
    '#F3D9FA',
    '#EEBEFA',
    '#E599F7',
    '#DA77F2',
    '#AE3EC9',
    '#9731AF',
    '#7B288F',
    '#601F70',
    '#451650',
  ],
}

const HEX_COLOR_PATTERN = /^#?([0-9a-f]{3}|[0-9a-f]{6})$/i

function clampChannel(value: number): number {
  return Math.min(255, Math.max(0, Math.round(value)))
}

function parseHexColor(color: string): [number, number, number] {
  const hex = color.slice(1)
  return [
    Number.parseInt(hex.slice(0, 2), 16),
    Number.parseInt(hex.slice(2, 4), 16),
    Number.parseInt(hex.slice(4, 6), 16),
  ]
}

function toHexColor(red: number, green: number, blue: number): string {
  return `#${[red, green, blue]
    .map((channel) => clampChannel(channel).toString(16).padStart(2, '0'))
    .join('')
    .toUpperCase()}`
}

function mixHexColor(color: string, target: string, colorWeight: number): string {
  const [red, green, blue] = parseHexColor(color)
  const [targetRed, targetGreen, targetBlue] = parseHexColor(target)
  const ratio = Math.min(1, Math.max(0, colorWeight))
  return toHexColor(
    red * ratio + targetRed * (1 - ratio),
    green * ratio + targetGreen * (1 - ratio),
    blue * ratio + targetBlue * (1 - ratio),
  )
}

const NEUTRAL_COLOR_WEIGHTS: Record<ThemeMode, Record<ThemeNeutralVarName, number>> = {
  light: {
    filledBottom: 0.05,
    filledContent: 0.08,
    filledOppo: 0.015,
    filledStrong: 0.12,
    textMain: 0.08,
    textSecondary: 0.1,
    textAuxiliary: 0.14,
    textDisabled: 0.1,
    textPlaceholder: 0.12,
    borderMain: 0.1,
    borderLight: 0.07,
    borderStrong: 0.12,
    dividerMain: 0.35,
    dividerLight: 0.35,
  },
  dark: {
    filledBottom: 0.12,
    filledContent: 0.15,
    filledOppo: 0.03,
    filledStrong: 0.16,
    textMain: 0.06,
    textSecondary: 0.08,
    textAuxiliary: 0.12,
    textDisabled: 0.1,
    textPlaceholder: 0.12,
    borderMain: 0.14,
    borderLight: 0.12,
    borderStrong: 0.16,
    dividerMain: 0.35,
    dividerLight: 0.35,
  },
}

function tintColor(base: string, accent: string, accentWeight: number): string {
  return mixHexColor(base, accent, 1 - accentWeight)
}

function tintNeutralColor(
  base: string | undefined,
  accent: string,
  accentWeight: number,
): string | undefined {
  if (!base) {
    return base
  }
  const normalizedBase = normalizeThemeColor(base)
  return normalizedBase ? tintColor(normalizedBase, accent, accentWeight) : base
}

function tintDividerColor(accent: string, alphaHex: string, mode: ThemeMode): string {
  const base = mode === 'light' ? '#000000' : '#FFFFFF'
  return `${tintColor(base, accent, NEUTRAL_COLOR_WEIGHTS[mode].dividerMain)}${alphaHex}`
}

/** 把 #RGB / #RRGGBB 规范化为 #RRGGBB；无效颜色返回 null。 */
export function normalizeThemeColor(value: string): string | null {
  const match = HEX_COLOR_PATTERN.exec(value.trim())
  const hex = match?.[1]?.toUpperCase()
  if (!hex) {
    return null
  }
  const expanded = hex.length === 3 ? hex.replace(/(.)/g, '$1$1') : hex
  return `#${expanded}`
}

/** 根据主题色和当前模式生成整套 Wot 主色与中性色变量。 */
export function getThemeColorVars(color: string, mode: ThemeMode): AbpThemeColorVars | undefined {
  const normalized = normalizeThemeColor(color)
  if (!normalized) {
    return undefined
  }
  const preset = THEME_COLOR_PRESETS.find((item) => item.color === normalized)
  if (!preset) {
    return undefined
  }
  const scale = WOT_COLOR_PRIMARY_SCALES[preset.id]
  const ordered =
    mode === 'dark'
      ? [
          scale[9],
          scale[8],
          scale[7],
          scale[6],
          scale[5],
          scale[4],
          scale[3],
          scale[2],
          scale[1],
          scale[0],
        ]
      : scale
  const baseVars = mode === 'light' ? lightThemeVars : darkThemeVars
  const neutralWeights = NEUTRAL_COLOR_WEIGHTS[mode]
  return {
    primary1: ordered[0],
    primary2: ordered[1],
    primary3: ordered[2],
    primary4: ordered[3],
    primary5: ordered[4],
    primary6: ordered[5],
    primary7: ordered[6],
    primary8: ordered[7],
    primary9: ordered[8],
    primary10: ordered[9],
    filledBottom: tintNeutralColor(baseVars.filledBottom, normalized, neutralWeights.filledBottom),
    filledContent: tintNeutralColor(
      baseVars.filledContent,
      normalized,
      neutralWeights.filledContent,
    ),
    filledOppo: tintNeutralColor(baseVars.filledOppo, normalized, neutralWeights.filledOppo),
    filledStrong: tintNeutralColor(baseVars.filledStrong, normalized, neutralWeights.filledStrong),
    textMain: tintNeutralColor(baseVars.textMain, normalized, neutralWeights.textMain),
    textSecondary: tintNeutralColor(
      baseVars.textSecondary,
      normalized,
      neutralWeights.textSecondary,
    ),
    textAuxiliary: tintNeutralColor(
      baseVars.textAuxiliary,
      normalized,
      neutralWeights.textAuxiliary,
    ),
    textDisabled: tintNeutralColor(baseVars.textDisabled, normalized, neutralWeights.textDisabled),
    textPlaceholder: tintNeutralColor(
      baseVars.textPlaceholder,
      normalized,
      neutralWeights.textPlaceholder,
    ),
    borderMain: tintNeutralColor(baseVars.borderMain, normalized, neutralWeights.borderMain),
    borderLight: tintNeutralColor(baseVars.borderLight, normalized, neutralWeights.borderLight),
    borderStrong: tintNeutralColor(baseVars.borderStrong, normalized, neutralWeights.borderStrong),
    dividerMain: tintDividerColor(normalized, '14', mode),
    dividerLight: tintDividerColor(normalized, '0A', mode),
  }
}
