/** DOM-free subset of ABP Angular AccountConfigOptions. */
export interface AbpAccountOptions {
  redirectUrl?: string
  isPersonalSettingsChangedConfirmationActive?: boolean
}

export interface AbpResolvedAccountOptions {
  redirectUrl: string
  isPersonalSettingsChangedConfirmationActive: boolean
}

/** Angular accountConfigOptionsFactory 的等价实现。 */
export function accountConfigOptionsFactory(
  options: AbpAccountOptions = {},
): AbpResolvedAccountOptions {
  return {
    redirectUrl: '/',
    isPersonalSettingsChangedConfirmationActive: true,
    ...options,
  }
}

/**
 * 无 Router 版本的 redirect 选择：传入 query 的 returnUrl，再回退到配置与 /。
 * 路由 query 的读取由宿主负责，组件内不应通过 DOM API 解析。
 */
export function getRedirectUrl(returnUrl?: string, options: AbpAccountOptions = {}): string {
  return returnUrl || options.redirectUrl || '/'
}

export type AccountConfigOptions = AbpAccountOptions
