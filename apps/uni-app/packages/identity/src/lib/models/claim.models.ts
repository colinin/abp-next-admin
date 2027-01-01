/** 用户或角色的声明。 */
export interface AbpIdentityClaimDto {
  id: string
  claimType: string
  claimValue?: string
}

/** 新增用户或角色声明。 */
export interface AbpIdentityClaimCreateDto {
  claimType: string
  claimValue: string
}

/** 更新用户或角色声明。 */
export interface AbpIdentityClaimUpdateDto {
  claimType: string
  claimValue: string
  newClaimValue: string
}

/** 删除用户或角色声明。 */
export interface AbpIdentityClaimDeleteDto {
  claimType: string
  claimValue: string
}
