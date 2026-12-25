/** ABP ApplicationConfigurationDto 的跨平台类型等价物。 */

export interface AbpNameValue {
  name: string
  value: string
}

export interface AbpLanguageInfo {
  cultureName?: string
  uiCultureName?: string
  displayName?: string
  twoLetterISOLanguageName?: string
  flagIcon?: string
}

export interface AbpDateTimeFormat {
  calendarAlgorithmType?: string
  dateTimeFormatLong?: string
  shortDatePattern?: string
  fullDateTimePattern?: string
  dateSeparator?: string
  shortTimePattern?: string
  longTimePattern?: string
}

export interface AbpCurrentCulture {
  displayName?: string
  englishName?: string
  threeLetterIsoLanguageName?: string
  twoLetterIsoLanguageName?: string
  isRightToLeft: boolean
  cultureName?: string
  name?: string
  nativeName?: string
  dateTimeFormat?: AbpDateTimeFormat
}

export interface AbpLocalizationResource {
  texts: Record<string, string>
  baseResources?: string[]
}

export interface AbpLocalizationTexts {
  resourceName: string
  texts: Record<string, string>
}

/** 通过 addLocalization() 提供的 UI 本地化资源。 */
export interface AbpLocalization {
  culture: string
  resources: AbpLocalizationTexts[]
}

export interface AbpLocalizationWithDefault {
  key: string
  defaultValue: string
}

export type AbpLocalizationParam = string | AbpLocalizationWithDefault

export interface AbpApplicationLocalizationConfiguration {
  values?: Record<string, Record<string, string>>
  resources?: Record<string, AbpLocalizationResource>
  languages?: AbpLanguageInfo[]
  currentCulture?: AbpCurrentCulture
  defaultResourceName?: string
  languagesMap?: Record<string, AbpNameValue[]>
  languageFilesMap?: Record<string, AbpNameValue[]>
  useRouteBasedCulture?: boolean
}

export interface AbpApplicationLocalization {
  resources: Record<string, AbpLocalizationResource>
  currentCulture: AbpCurrentCulture
}

export interface AbpApplicationLocalizationRequest {
  cultureName: string
  onlyDynamics?: boolean
}

export interface AbpApplicationAuthConfiguration {
  grantedPolicies: Record<string, boolean>
}

export interface AbpApplicationSettingConfiguration {
  values: Record<string, string>
}

export interface AbpApplicationFeatureConfiguration {
  values: Record<string, string>
}

export interface AbpApplicationGlobalFeatureConfiguration {
  enabledFeatures: string[]
}

export interface AbpCurrentUser {
  isAuthenticated: boolean
  id?: string
  tenantId?: string
  impersonatorUserId?: string
  impersonatorTenantId?: string
  impersonatorUserName?: string
  impersonatorTenantName?: string
  userName?: string
  name?: string
  surName?: string
  email?: string
  emailVerified?: boolean
  phoneNumber?: string
  phoneNumberVerified?: boolean
  roles?: string[]
}

export interface AbpCurrentTenant {
  id?: string
  name?: string
  isAvailable: boolean
}

export interface AbpFindTenantResult {
  success: boolean
  tenantId?: string
  name?: string
  normalizedName?: string
  isActive: boolean
}

export interface AbpMultiTenancyInfo {
  isEnabled: boolean
  userSharingStrategy?: string
}

export interface AbpClockConfiguration {
  kind?: string
}

export interface AbpIanaTimeZone {
  timeZoneName?: string
}

export interface AbpWindowsTimeZone {
  timeZoneId?: string
}

export interface AbpTimingConfiguration {
  timeZone?: {
    iana?: AbpIanaTimeZone
    windows?: AbpWindowsTimeZone
  }
}

export interface AbpApplicationConfiguration {
  localization?: AbpApplicationLocalizationConfiguration
  auth?: AbpApplicationAuthConfiguration
  setting?: AbpApplicationSettingConfiguration
  currentUser?: AbpCurrentUser
  features?: AbpApplicationFeatureConfiguration
  globalFeatures?: AbpApplicationGlobalFeatureConfiguration
  multiTenancy?: AbpMultiTenancyInfo
  currentTenant?: AbpCurrentTenant | null
  timing?: AbpTimingConfiguration
  clock?: AbpClockConfiguration
  extraProperties?: Record<string, unknown>
  [key: string]: unknown
}

export interface AbpApplicationConfigurationRequestOptions {
  includeLocalizationResources?: boolean
}

export interface AbpSessionState {
  language: string
  tenant: AbpCurrentTenant | null
}
