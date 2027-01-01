export interface AbpLinkUserBaseDto {
  userId: string
  tenantId?: string
}

export interface AbpLinkUserInput extends AbpLinkUserBaseDto {
  token: string
}

export type AbpUnLinkUserInput = AbpLinkUserBaseDto

export type AbpVerifyLinkUserInput = AbpLinkUserBaseDto

export interface AbpVerifyLinkTokenInput extends AbpLinkUserBaseDto {
  token: string
}

export interface AbpLinkUserDto {
  linkUserId: string
  linkUserName: string
  linkTenantId?: string
  linkTenantName?: string
  directlyLinked: boolean
}

export interface AbpVerifyLinkUserDto {
  linkUserId?: string
  linkUserName?: string
  linkTenantId?: string
  linkTenantName?: string
  isLinked: boolean
}
