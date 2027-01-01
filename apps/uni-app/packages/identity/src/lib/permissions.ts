/** ABP Identity 用户权限。 */
export const IdentityUserPermissions = {
  Default: 'AbpIdentity.Users',
  Create: 'AbpIdentity.Users.Create',
  Delete: 'AbpIdentity.Users.Delete',
  Update: 'AbpIdentity.Users.Update',
  ManagePermissions: 'AbpIdentity.Users.ManagePermissions',
  ManageRoles: 'AbpIdentity.Users.Update.ManageRoles',
  ManageClaims: 'AbpIdentity.Users.ManageClaims',
  ManageOrganizationUnits: 'AbpIdentity.Users.ManageOrganizationUnits',
  ResetPassword: 'AbpIdentity.Users.ResetPassword',
  Impersonation: 'AbpIdentity.Users.Impersonation',
} as const

/** ABP Identity 角色权限。 */
export const IdentityRolePermissions = {
  Default: 'AbpIdentity.Roles',
  Create: 'AbpIdentity.Roles.Create',
  Delete: 'AbpIdentity.Roles.Delete',
  Update: 'AbpIdentity.Roles.Update',
  ManagePermissions: 'AbpIdentity.Roles.ManagePermissions',
  ManageClaims: 'AbpIdentity.Roles.ManageClaims',
  ManageOrganizationUnits: 'AbpIdentity.Roles.ManageOrganizationUnits',
} as const

/** LINGYUN Identity 声明类型权限。 */
export const IdentityClaimTypePermissions = {
  Default: 'AbpIdentity.IdentityClaimTypes',
  Create: 'AbpIdentity.IdentityClaimTypes.Create',
  Delete: 'AbpIdentity.IdentityClaimTypes.Delete',
  Update: 'AbpIdentity.IdentityClaimTypes.Update',
} as const

/** LINGYUN Identity 组织单元权限。 */
export const OrganizationUnitPermissions = {
  Default: 'AbpIdentity.OrganizationUnits',
  Create: 'AbpIdentity.OrganizationUnits.Create',
  Update: 'AbpIdentity.OrganizationUnits.Update',
  Delete: 'AbpIdentity.OrganizationUnits.Delete',
  ManageUsers: 'AbpIdentity.OrganizationUnits.ManageUsers',
  ManageRoles: 'AbpIdentity.OrganizationUnits.ManageRoles',
  ManagePermissions: 'AbpIdentity.OrganizationUnits.ManagePermissions',
} as const

/** LINGYUN Identity 用户会话权限。 */
export const IdentitySessionPermissions = {
  Default: 'AbpIdentity.IdentitySessions',
  Revoke: 'AbpIdentity.IdentitySessions.Revoke',
} as const

/** ABP Identity 用户查找权限。 */
export const UserLookupPermissions = {
  Default: 'AbpIdentity.UserLookup',
} as const
