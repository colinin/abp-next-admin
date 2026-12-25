import { createToken } from '@abp/core'
import type { AbpThemeStore } from '../theme-store'

export const ABP_THEME = createToken<AbpThemeStore>('theme.store')
