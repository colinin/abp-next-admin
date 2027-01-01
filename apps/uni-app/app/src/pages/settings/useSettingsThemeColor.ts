import { computed, ref } from 'vue'
import { useI18n } from '@abp/i18n'
import {
  DEFAULT_THEME_COLOR,
  THEME_COLOR_PRESETS,
  useThemePreference,
  type AbpThemeColorPresetId,
} from '@abp/theme'

type ThemeColorOptionId = AbpThemeColorPresetId | 'default'

interface ThemeColorOption {
  readonly id: ThemeColorOptionId
  readonly color: string
  readonly label: string
  readonly isDefault: boolean
}

export function useSettingsThemeColor() {
  const { t } = useI18n()
  const themeApi = useThemePreference()
  const { isDefaultThemeColor, themeColor } = themeApi

  const themeColorPickerVisible = ref(false)

  const presetLabels = computed<Record<AbpThemeColorPresetId, string>>(() => ({
    blue: t('theme.color.blue'),
    cyan: t('theme.color.cyan'),
    green: t('theme.color.green'),
    orange: t('theme.color.orange'),
    red: t('theme.color.red'),
    purple: t('theme.color.purple'),
  }))
  const themeColorOptions = computed<ThemeColorOption[]>(() => [
    {
      id: 'default',
      color: DEFAULT_THEME_COLOR,
      label: t('theme.color.default'),
      isDefault: true,
    },
    ...THEME_COLOR_PRESETS.map((preset) => ({
      ...preset,
      label: presetLabels.value[preset.id],
      isDefault: false,
    })),
  ])
  const themeColorLabel = computed(() => {
    if (isDefaultThemeColor.value) {
      return t('theme.color.default')
    }
    const preset = THEME_COLOR_PRESETS.find(({ color }) => color === themeColor.value)
    return preset ? presetLabels.value[preset.id] : t('theme.color.default')
  })
  const themeColorOptionId = computed<ThemeColorOptionId>(() => {
    if (isDefaultThemeColor.value) {
      return 'default'
    }
    return THEME_COLOR_PRESETS.find(({ color }) => color === themeColor.value)?.id ?? 'default'
  })

  function openThemeColorPicker(): void {
    themeColorPickerVisible.value = true
  }

  function selectThemeColor(optionId: string): void {
    if (optionId === 'default') {
      themeApi.setThemeColor(null)
      return
    }
    const preset = THEME_COLOR_PRESETS.find(({ id }) => id === optionId)
    if (preset) {
      themeApi.setThemeColor(preset.color)
    }
  }

  return {
    themeColor,
    themeColorOptions,
    themeColorLabel,
    themeColorOptionId,
    themeColorPickerVisible,
    openThemeColorPicker,
    selectThemeColor,
  }
}
