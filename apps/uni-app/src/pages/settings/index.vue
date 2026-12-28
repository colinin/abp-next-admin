<script setup lang="ts">
import { useI18n } from '@abp/i18n'
import { AbpIconCell } from '@abp/components'
import { useNavbarBack } from '@/hooks/useNavbarBack'
import { useSettingsLanguage } from './useSettingsLanguage'
import { useSettingsTheme } from './useSettingsTheme'
import { useSettingsTimezone } from './useSettingsTimezone'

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
        icon-color="var(--wot-warning-main)"
        :title="t('theme.cellTitle')"
        :value="themeLabel"
        is-link
        @click="openThemePicker"
      />
      <AbpIconCell
        icon="language"
        icon-color="var(--wot-success-main)"
        :title="t('settings.language')"
        :value="currentLanguageLabel"
        is-link
        @click="openLanguagePicker"
      />
      <AbpIconCell
        icon="time-line"
        icon-color="var(--wot-primary-4)"
        :title="t('settings.timeZone')"
        :value="currentTimeZoneLabel"
        is-link
        @click="openTimeZonePicker"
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
    <wd-dialog />
    <wd-toast />
  </view>
</template>
