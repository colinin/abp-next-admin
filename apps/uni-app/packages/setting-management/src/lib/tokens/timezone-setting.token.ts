import type { AbpTimezoneSettingService } from '../proxies/timezone-setting.service'
import { createToken } from '@abp/core'

export const ABP_TIMEZONE_SETTING = createToken<AbpTimezoneSettingService>(
  'setting-management.timezone',
)
