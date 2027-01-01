import type { AbpDateTimeFormat } from '../models/configuration.models'
import type { AbpConfigStateService } from '../services/config-state.service'

function getDateFormat(configState: AbpConfigStateService): AbpDateTimeFormat | undefined {
  return configState.getDeep<AbpDateTimeFormat>('localization.currentCulture.dateTimeFormat')
}

export function getShortDateFormat(configState: AbpConfigStateService): string | undefined {
  return getDateFormat(configState)?.shortDatePattern
}

export function getShortTimeFormat(configState: AbpConfigStateService): string | undefined {
  return getDateFormat(configState)?.shortTimePattern?.replace('tt', 'a')
}

export function getShortDateShortTimeFormat(
  configState: AbpConfigStateService,
): string | undefined {
  const date = getShortDateFormat(configState)
  const time = getShortTimeFormat(configState)
  return date && time ? `${date} ${time}` : undefined
}
