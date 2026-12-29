<script setup lang="ts">
import { useI18n } from '@abp/i18n'
import { AbpIconCell } from '@abp/components'
import { useNavbarBack } from '@/hooks/useNavbarBack'
import { useSettingsLanguage } from './useSettingsLanguage'
import { useSettingsTheme } from './useSettingsTheme'
import { useSettingsThemeColor } from './useSettingsThemeColor'
import { useSettingsTimezone } from './useSettingsTimezone'
import ThemeColorPicker from './components/ThemeColorPicker.vue'

const SETTINGS_ICON_COLORS = {
  theme: '#D97706',
  language: '#16A34A',
  timeZone: '#2563EB',
  notifications: '#DC2626',
} as const

const { t } = useI18n()
const { canGoBack, goBack } = useNavbarBack()
const {
  themeOptions,
  themeLabel,
  themePickerVisible,
  themePickerValue,
  openThemePicker,
  handleThemePicked,
} = useSettingsTheme()
const {
  themeColor,
  themeColorOptions,
  themeColorLabel,
  themeColorOptionId,
  themeColorPickerVisible,
  openThemeColorPicker,
  selectThemeColor,
} = useSettingsThemeColor()
const {
  languageOptions,
  currentLanguageLabel,
  languagePickerVisible,
  languagePickerValue,
  openLanguagePicker,
  handleLanguagePicked,
} = useSettingsLanguage()
const {
  timeZoneOptions,
  currentTimeZoneLabel,
  timeZonePickerVisible,
  timeZonePickerValue,
  openTimeZonePicker,
  handleTimeZonePicked,
} = useSettingsTimezone()

function goToPage(url: string): void {
  uni.navigateTo({ url })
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
    <wd-cell-group border>
      <AbpIconCell
        icon="skin"
        :icon-color="SETTINGS_ICON_COLORS.theme"
        :title="t('theme.cellTitle')"
        :value="themeLabel"
        is-link
        @click="openThemePicker"
      />
      <AbpIconCell
        icon="brush"
        :icon-color="themeColor"
        :title="t('theme.color.cellTitle')"
        :value="themeColorLabel"
        is-link
        @click="openThemeColorPicker"
      />
      <AbpIconCell
        icon="language"
        :icon-color="SETTINGS_ICON_COLORS.language"
        :title="t('settings.language')"
        :value="currentLanguageLabel"
        is-link
        @click="openLanguagePicker"
      />
      <AbpIconCell
        icon="time-line"
        :icon-color="SETTINGS_ICON_COLORS.timeZone"
        :title="t('settings.timeZone')"
        :value="currentTimeZoneLabel"
        is-link
        @click="openTimeZonePicker"
      />
      <AbpIconCell
        icon="notification"
        :icon-color="SETTINGS_ICON_COLORS.notifications"
        :title="t('settings.notifications')"
        is-link
        @click="goToPage('/pages/settings/notifications/index')"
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
    <wd-picker
      v-model:visible="languagePickerVisible"
      v-model="languagePickerValue"
      :title="t('settings.languagePickerTitle')"
      :cancel-button-text="t('common.cancel')"
      :confirm-button-text="t('common.confirm')"
      :columns="languageOptions"
      @confirm="handleLanguagePicked"
    />
    <wd-picker
      v-model:visible="timeZonePickerVisible"
      v-model="timeZonePickerValue"
      :title="t('settings.timeZonePickerTitle')"
      :cancel-button-text="t('common.cancel')"
      :confirm-button-text="t('common.confirm')"
      :columns="timeZoneOptions"
      @confirm="handleTimeZonePicked"
    />
    <ThemeColorPicker
      v-model="themeColorPickerVisible"
      :title="t('theme.color.pickerTitle')"
      :options="themeColorOptions"
      :selected-id="themeColorOptionId"
      @select="selectThemeColor"
    />
    <wd-dialog />
    <wd-toast />
  </view>
</template>
