import type {
  ExtensibleEntityDto,
  ExtensibleFullAuditedEntityDto,
  ExtensibleObject,
  PagedAndSortedResultRequestDto,
} from '@abp/core'

export interface AbpRegisterDto extends ExtensibleObject {
  userName: string
  emailAddress: string
  password: string
  appName: string
}

export interface AbpResetPasswordDto {
  userId: string
  resetToken: string
  password: string
}

export interface AbpSendPasswordResetCodeDto {
  email: string
  appName: string
  returnUrl?: string
  returnUrlHash?: string
}

export interface AbpVerifyPasswordResetTokenInput {
  userId: string
  resetToken: string
}

export interface AbpProfileDto extends ExtensibleObject {
  userName?: string
  email?: string
  name?: string
  surname?: string
  phoneNumber?: string
  isExternal: boolean
  hasPassword: boolean
  concurrencyStamp?: string
}

export interface AbpUpdateProfileDto extends ExtensibleObject {
  userName?: string
  email?: string
  name?: string
  surname?: string
  phoneNumber?: string
  concurrencyStamp?: string
}

export interface AbpChangePasswordInput {
  currentPassword?: string
  newPassword: string
}

export interface AbpWeChatRegisterDto {
  code: string
  password?: string
  userName?: string
  emailAddress?: string
}

export interface AbpPhoneRegisterDto {
  phoneNumber: string
  name?: string
  userName?: string
  emailAddress?: string
  password?: string
  code: string
}

export interface AbpPhoneResetPasswordDto {
  phoneNumber: string
  newPassword: string
  code: string
}

export interface AbpSendPhoneRegisterCodeDto {
  phoneNumber: string
}

export interface AbpSendPhoneSigninCodeDto {
  phoneNumber: string
}

export interface AbpSendPhoneResetPasswordCodeDto {
  phoneNumber: string
}

export interface AbpSendEmailRegisterCodeDto {
  emailAddress: string
}

export interface AbpSendEmailSigninCodeDto {
  emailAddress: string
}

export interface AbpVerifyEmailRegisterCodeInput {
  emailAddress: string
  verifyCode: string
}

export interface AbpSendEmailConfirmCodeDto {
  email: string
  appName: string
  returnUrl?: string
  returnUrlHash?: string
}

export interface AbpSendUserEmailConfirmCodeDto {
  userId: string
  appName: string
  returnUrl?: string
  returnUrlHash?: string
}

export interface AbpConfirmEmailInput {
  confirmToken: string
}

export interface AbpConfirmUserEmailInput {
  userId: string
  confirmToken: string
}

export interface AbpGetTwoFactorProvidersInput {
  userId: string
}

export interface AbpGetMySessionsInput extends PagedAndSortedResultRequestDto {
  device?: string
  clientId?: string
}

export interface AbpIdentitySessionDto extends ExtensibleEntityDto<string> {
  sessionId: string
  device?: string
  deviceInfo?: string
  clientId?: string
  ipAddresses?: string
  userId: string
  signedIn: string
  lastAccessed?: string
}

export interface AbpTwoFactorEnabledDto {
  enabled: boolean
}

export interface AbpSendChangePhoneNumberCodeInput {
  newPhoneNumber: string
}

export interface AbpChangePhoneNumberInput {
  newPhoneNumber: string
  code: string
}

export interface AbpSendChangeEmailCodeInput {
  newEmail: string
}

export interface AbpChangeEmailInput {
  newEmail: string
  code: string
}

export interface AbpAuthenticatorDto {
  isAuthenticated: boolean
  sharedKey?: string
  authenticatorUri?: string
}

export interface AbpVerifyAuthenticatorCodeInput {
  authenticatorCode: string
}

export interface AbpAuthenticatorRecoveryCodeDto {
  recoveryCodes?: string[]
}

export interface AbpAuthenticatorRecoveryCodeCountDto {
  recoveryCodeNumber: number
  availableNumber: number
}

/**
 * POST /api/account/register 的返回值。
 * 字段与 ABP 10.7 IdentityUserDto 对齐，包含 Angular v11 旧 proxy 缺少的三个字段。
 */
export interface AbpIdentityUserDto extends ExtensibleFullAuditedEntityDto<string> {
  tenantId?: string
  userName?: string
  name?: string
  surname?: string
  email?: string
  emailConfirmed?: boolean
  phoneNumber?: string
  phoneNumberConfirmed?: boolean
  isActive?: boolean
  lockoutEnabled?: boolean
  accessFailedCount?: number
  lockoutEnd?: string
  concurrencyStamp?: string
  entityVersion?: number
  lastPasswordChangeTime?: string
}
