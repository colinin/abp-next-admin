import { computed, ref } from 'vue'
import { useToast } from '@wot-ui/ui'
import { ABP_CONFIG_STATE, container } from '@abp/core'
import { useI18n } from '@abp/i18n'

export function useSettingsLanguage() {
  const toast = useToast()
  const i18n = useI18n()
  const { t } = i18n
  const configState = container.resolve(ABP_CONFIG_STATE)

  const languagePickerVisible = ref(false)
  const languagePickerValue = ref<(string | number)[]>([])
  const languageSwitching = ref(false)
  const currentLanguage = computed(() => i18n.currentLanguage)
  const languageOptions = computed<Array<{ label: string; value: string }>>(() => {
    const languages = configState.getOne('localization')?.languages ?? []
    return languages.flatMap((language) => {
      const value = language.cultureName ?? language.uiCultureName
      if (!value) {
        return []
      }
      return [{ label: language.displayName?.trim() || value, value }]
    })
  })
  const currentLanguageLabel = computed(
    () =>
      languageOptions.value.find(({ value }) => value === currentLanguage.value)?.label ??
      currentLanguage.value,
  )

  function openLanguagePicker(): void {
    if (languageSwitching.value) {
      return
    }
    languagePickerValue.value = [currentLanguage.value]
    languagePickerVisible.value = true
  }

  async function handleLanguagePicked(event: { value: (string | number)[] }): Promise<void> {
    const cultureName = event.value[0]
    if (
      typeof cultureName !== 'string' ||
      !cultureName ||
      cultureName === currentLanguage.value ||
      languageSwitching.value
    ) {
      return
    }
    languageSwitching.value = true
    try {
      await configState.refreshLocalization(cultureName)
      i18n.setLanguage(cultureName)
    } catch {
      toast.error({ msg: t('settings.languageLoadFailed'), duration: 1800 })
    } finally {
      languageSwitching.value = false
    }
  }

  return {
    languageOptions,
    currentLanguageLabel,
    languagePickerVisible,
    languagePickerValue,
    openLanguagePicker,
    handleLanguagePicked,
  }
}
