import type { AbpLocalization } from '@abp/core'
import { enI18nTexts } from './en'
import { zhHansI18nTexts } from './zh-Hans'

export const ABP_I18N_RESOURCE_NAME = 'Ux'

export type I18nKey = keyof typeof zhHansI18nTexts

const cultures: ReadonlyArray<{ culture: string; texts: Record<string, string> }> = [
  { culture: 'zh-Hans', texts: { ...zhHansI18nTexts } },
  { culture: 'zh', texts: { ...zhHansI18nTexts } },
  { culture: 'zh-CN', texts: { ...zhHansI18nTexts } },
  { culture: 'en', texts: enI18nTexts },
  { culture: 'en-US', texts: enI18nTexts },
]

export const abpI18nLocalizations: readonly AbpLocalization[] = cultures.map(
  ({ culture, texts }) => ({
    culture,
    resources: [{ resourceName: ABP_I18N_RESOURCE_NAME, texts }],
  }),
)
