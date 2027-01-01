import { computed, ref } from 'vue'
import { useDialog } from '@wot-ui/ui'
import { useI18n } from '@abp/i18n'
import { useThemePreference, type ThemePreference } from '@abp/theme'

function readThemePreference(value: string | number | undefined): ThemePreference | null {
  if (value === 'light' || value === 'dark' || value === 'system') {
    return value
  }
  return null
}

export function useSettingsTheme() {
  const dialog = useDialog()
  const { t } = useI18n()
  const themeApi = useThemePreference()
  const { theme, themePreference } = themeApi

  const themeOptions = computed<Array<{ label: string; value: ThemePreference }>>(() => [
    { label: t('theme.light'), value: 'light' },
    { label: t('theme.dark'), value: 'dark' },
    { label: t('theme.system'), value: 'system' },
  ])
  const themeLabels = computed<Record<ThemePreference, string>>(() => ({
    light: t('theme.light'),
    dark: t('theme.dark'),
    system: t('theme.system'),
  }))
  const themeLabel = computed(() => themeLabels.value[themePreference.value])
  const effectiveThemeLabel = computed(() =>
    t(theme.value === 'dark' ? 'theme.modeDark' : 'theme.modeLight'),
  )
  const themePickerVisible = ref(false)
  const themePickerValue = ref<(string | number)[]>([themePreference.value])

  function openThemePicker(): void {
    themePickerValue.value = [themePreference.value]
    themePickerVisible.value = true
  }

  async function handleThemePicked(event: { value: (string | number)[] }): Promise<void> {
    const nextPreference = readThemePreference(event.value[0])
    if (!nextPreference || nextPreference === themePreference.value) {
      return
    }
    const nextName = themeLabels.value[nextPreference]
    try {
      const result = await dialog.confirm({
        title: t('theme.switchTitle'),
        msg:
          nextPreference === 'system'
            ? t('theme.confirmSystem')
            : t('theme.confirmNamed', nextName),
        confirmButtonText: t('theme.confirmSwitch'),
        cancelButtonText: t('common.cancel'),
      })
      if (result.action === 'confirm') {
        themeApi.setThemePreference(nextPreference)
      }
    } catch {
      // 取消或关闭确认弹窗时保持原主题。
    }
  }

  return {
    themeOptions,
    themeLabel,
    effectiveThemeLabel,
    themePickerVisible,
    themePickerValue,
    openThemePicker,
    handleThemePicked,
  }
}
