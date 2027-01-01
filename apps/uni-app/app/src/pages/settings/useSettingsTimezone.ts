import { computed, ref } from 'vue'
import { useToast } from '@wot-ui/ui'
import { ABP_TIMEZONE, container } from '@abp/core'
import { useI18n } from '@abp/i18n'
import { ABP_TIMEZONE_SETTING } from '@abp/setting-management'

export function useSettingsTimezone() {
  const toast = useToast()
  const { t } = useI18n()
  const timeZoneService = container.resolve(ABP_TIMEZONE)
  const timeZoneSettingService = container.resolve(ABP_TIMEZONE_SETTING)

  const timeZonePickerVisible = ref(false)
  const timeZonePickerValue = ref<(string | number)[]>([])
  const timeZoneSwitching = ref(false)
  const canEditTimeZone = timeZoneService.isUtcClockEnabled$
  const currentTimeZone = timeZoneService.timezone$
  const timeZoneOptions = ref<Array<{ label: string; value: string }>>([])
  const currentTimeZoneLabel = computed(
    () =>
      timeZoneOptions.value.find(({ value }) => value.includes(currentTimeZone.value))?.label ??
      currentTimeZone.value,
  )

  async function openTimeZonePicker(): Promise<void> {
    if (timeZoneSwitching.value || !canEditTimeZone.value) {
      return
    }
    timeZonePickerValue.value = [currentTimeZone.value]
    timeZonePickerVisible.value = true
    try {
      if (timeZoneOptions.value.length > 0) {
        return
      }
      const timeZones = await timeZoneSettingService.getTimeZones()
      timeZoneOptions.value = timeZones.map((timeZone) => {
        return {
          label: timeZone.name,
          value: timeZone.value,
        }
      })
    } catch {
      toast.error({ msg: t('settings.timeZoneLoadFailed') })
    }
  }

  async function handleTimeZonePicked(event: { value: (string | number)[] }): Promise<void> {
    const timeZone = event.value[0]
    if (
      typeof timeZone !== 'string' ||
      !timeZone ||
      timeZone === currentTimeZone.value ||
      timeZoneSwitching.value
    ) {
      return
    }
    timeZoneSwitching.value = true
    try {
      await timeZoneSettingService.setMyTimeZone(timeZone)
      timeZoneService.setTimezone(timeZone)
    } catch {
      toast.error({ msg: t('settings.timeZoneLoadFailed') })
    } finally {
      timeZoneSwitching.value = false
    }
  }

  return {
    timeZoneOptions,
    canEditTimeZone,
    currentTimeZoneLabel,
    timeZonePickerVisible,
    timeZonePickerValue,
    openTimeZonePicker,
    handleTimeZonePicked,
  }
}
