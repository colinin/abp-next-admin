<script setup lang="ts">
import { computed, ref } from 'vue'
import { useDialog } from '@wot-ui/ui'
import { useI18n } from '@abp/i18n'
import { useThemePreference, type ThemePreference } from '@abp/theme'
import { useNavbarBack } from '@/hooks/useNavbarBack'

const dialog = useDialog()
const { t } = useI18n()
const { canGoBack, goBack } = useNavbarBack()
const { theme, themePreference, setThemePreference } = useThemePreference()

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

function readThemePreference(value: string | number | undefined): ThemePreference | null {
  if (value === 'light' || value === 'dark' || value === 'system') {
    return value
  }
  return null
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
        nextPreference === 'system' ? t('theme.confirmSystem') : t('theme.confirmNamed', nextName),
      confirmButtonText: t('theme.confirmSwitch'),
      cancelButtonText: t('common.cancel'),
    })
    if (result.action === 'confirm') {
      setThemePreference(nextPreference)
    }
  } catch {
    // 取消或关闭确认弹窗时保持原主题。
  }
}
</script>

<template>
  <view>
    <wd-navbar
      :title="t('settings.title')"
      :left-arrow="canGoBack"
      safe-area-inset-top
      @click-left="goBack"
    />
    <wd-cell-group :border="false">
      <wd-cell
        :title="t('theme.cellTitle')"
        :value="themeLabel"
        :label="t('theme.currentDisplay', effectiveThemeLabel)"
        is-link
        @click="openThemePicker"
      />
    </wd-cell-group>
    <wd-picker
      v-model:visible="themePickerVisible"
      v-model="themePickerValue"
      :title="t('theme.pickerTitle')"
      :cancel-button-text="t('common.cancel')"
      :confirm-button-text="t('common.confirm')"
      :columns="themeOptions"
      @confirm="handleThemePicked"
    />
    <wd-dialog />
  </view>
</template>
