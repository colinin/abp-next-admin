import { describe, expect, it } from 'vitest'
import {
  IdentityClaimTypePermissions,
  IdentityRolePermissions,
  IdentitySessionPermissions,
  IdentityUserPermissions,
  OrganizationUnitPermissions,
  UserLookupPermissions,
} from './permissions'

describe('identity permission constants', () => {
  it('matches the ABP and LINGYUN permission names', () => {
    expect(IdentityUserPermissions).toEqual({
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
    })
    expect(IdentityRolePermissions).toEqual({
      Default: 'AbpIdentity.Roles',
      Create: 'AbpIdentity.Roles.Create',
      Delete: 'AbpIdentity.Roles.Delete',
      Update: 'AbpIdentity.Roles.Update',
      ManagePermissions: 'AbpIdentity.Roles.ManagePermissions',
      ManageClaims: 'AbpIdentity.Roles.ManageClaims',
      ManageOrganizationUnits: 'AbpIdentity.Roles.ManageOrganizationUnits',
    })
    expect(IdentityClaimTypePermissions).toEqual({
      Default: 'AbpIdentity.IdentityClaimTypes',
      Create: 'AbpIdentity.IdentityClaimTypes.Create',
      Delete: 'AbpIdentity.IdentityClaimTypes.Delete',
      Update: 'AbpIdentity.IdentityClaimTypes.Update',
    })
    expect(OrganizationUnitPermissions).toEqual({
      Default: 'AbpIdentity.OrganizationUnits',
      Create: 'AbpIdentity.OrganizationUnits.Create',
      Update: 'AbpIdentity.OrganizationUnits.Update',
      Delete: 'AbpIdentity.OrganizationUnits.Delete',
      ManageUsers: 'AbpIdentity.OrganizationUnits.ManageUsers',
      ManageRoles: 'AbpIdentity.OrganizationUnits.ManageRoles',
      ManagePermissions: 'AbpIdentity.OrganizationUnits.ManagePermissions',
    })
    expect(IdentitySessionPermissions).toEqual({
      Default: 'AbpIdentity.IdentitySessions',
      Revoke: 'AbpIdentity.IdentitySessions.Revoke',
    })
    expect(UserLookupPermissions).toEqual({
      Default: 'AbpIdentity.UserLookup',
    })
  })
})
