import type { AbpHttp, ListResultDto, PagedResultDto } from '@abp/core'
import { ABP_HTTP, inject, injectable } from '@abp/core'
import { ABP_IDENTITY_REMOTE_SERVICE_NAME } from '../constants'
import type {
  AbpIdentityClaimCreateDto,
  AbpIdentityClaimDeleteDto,
  AbpIdentityClaimDto,
  AbpIdentityClaimUpdateDto,
  AbpIdentityOrganizationUnitDto,
  AbpIdentityRoleDto,
  AbpIdentityTwoFactorEnabledDto,
  AbpIdentityUserCreateDto,
  AbpIdentityUserDto,
  AbpIdentityUserGetListInput,
  AbpIdentityUserOrganizationUnitUpdateDto,
  AbpIdentityUserSetPasswordInput,
  AbpIdentityUserUpdateDto,
  AbpIdentityUserUpdateRolesDto,
} from '../models'

const USERS_URL = '/api/identity/users'

/** ABP Identity 与 LINGYUN Identity 用户控制器 HTTP 代理。 */
@injectable()
export class AbpIdentityUserService {
  public constructor(@inject(ABP_HTTP) private readonly http: AbpHttp) {}

  public get(id: string): Promise<AbpIdentityUserDto> {
    return this.http.get<AbpIdentityUserDto>(`${USERS_URL}/${encodeURIComponent(id)}`, {
      apiName: ABP_IDENTITY_REMOTE_SERVICE_NAME,
    })
  }

  public getList(
    input: AbpIdentityUserGetListInput = {},
  ): Promise<PagedResultDto<AbpIdentityUserDto>> {
    return this.http.get<PagedResultDto<AbpIdentityUserDto>>(USERS_URL, {
      apiName: ABP_IDENTITY_REMOTE_SERVICE_NAME,
      params: { ...input },
    })
  }

  public create(input: AbpIdentityUserCreateDto): Promise<AbpIdentityUserDto> {
    return this.http.post<AbpIdentityUserDto>(USERS_URL, input, {
      apiName: ABP_IDENTITY_REMOTE_SERVICE_NAME,
    })
  }

  public update(id: string, input: AbpIdentityUserUpdateDto): Promise<AbpIdentityUserDto> {
    return this.http.put<AbpIdentityUserDto>(`${USERS_URL}/${encodeURIComponent(id)}`, input, {
      apiName: ABP_IDENTITY_REMOTE_SERVICE_NAME,
    })
  }

  public delete(id: string): Promise<void> {
    return this.http.delete<void>(`${USERS_URL}/${encodeURIComponent(id)}`, {
      apiName: ABP_IDENTITY_REMOTE_SERVICE_NAME,
    })
  }

  public findById(id: string): Promise<AbpIdentityUserDto> {
    return this.http.get<AbpIdentityUserDto>(`${USERS_URL}/by-id/${encodeURIComponent(id)}`, {
      apiName: ABP_IDENTITY_REMOTE_SERVICE_NAME,
    })
  }

  public getRoles(id: string): Promise<ListResultDto<AbpIdentityRoleDto>> {
    return this.http.get<ListResultDto<AbpIdentityRoleDto>>(
      `${USERS_URL}/${encodeURIComponent(id)}/roles`,
      { apiName: ABP_IDENTITY_REMOTE_SERVICE_NAME },
    )
  }

  public getAssignableRoles(): Promise<ListResultDto<AbpIdentityRoleDto>> {
    return this.http.get<ListResultDto<AbpIdentityRoleDto>>(`${USERS_URL}/assignable-roles`, {
      apiName: ABP_IDENTITY_REMOTE_SERVICE_NAME,
    })
  }

  public updateRoles(id: string, input: AbpIdentityUserUpdateRolesDto): Promise<void> {
    return this.http.put<void>(`${USERS_URL}/${encodeURIComponent(id)}/roles`, input, {
      apiName: ABP_IDENTITY_REMOTE_SERVICE_NAME,
    })
  }

  public findByUsername(userName: string): Promise<AbpIdentityUserDto> {
    return this.http.get<AbpIdentityUserDto>(
      `${USERS_URL}/by-username/${encodeURIComponent(userName)}`,
      { apiName: ABP_IDENTITY_REMOTE_SERVICE_NAME },
    )
  }

  public findByEmail(email: string): Promise<AbpIdentityUserDto> {
    return this.http.get<AbpIdentityUserDto>(`${USERS_URL}/by-email/${encodeURIComponent(email)}`, {
      apiName: ABP_IDENTITY_REMOTE_SERVICE_NAME,
    })
  }

  public getOrganizationUnits(id: string): Promise<ListResultDto<AbpIdentityOrganizationUnitDto>> {
    return this.http.get<ListResultDto<AbpIdentityOrganizationUnitDto>>(
      `${USERS_URL}/${encodeURIComponent(id)}/organization-units`,
      { apiName: ABP_IDENTITY_REMOTE_SERVICE_NAME },
    )
  }

  public setOrganizationUnits(
    id: string,
    input: AbpIdentityUserOrganizationUnitUpdateDto,
  ): Promise<void> {
    return this.http.put<void>(`${USERS_URL}/${encodeURIComponent(id)}/organization-units`, input, {
      apiName: ABP_IDENTITY_REMOTE_SERVICE_NAME,
    })
  }

  public removeOrganizationUnit(id: string, ouId: string): Promise<void> {
    return this.http.delete<void>(
      `${USERS_URL}/${encodeURIComponent(id)}/organization-units/${encodeURIComponent(ouId)}`,
      { apiName: ABP_IDENTITY_REMOTE_SERVICE_NAME },
    )
  }

  public getClaims(id: string): Promise<ListResultDto<AbpIdentityClaimDto>> {
    return this.http.get<ListResultDto<AbpIdentityClaimDto>>(
      `${USERS_URL}/${encodeURIComponent(id)}/claims`,
      { apiName: ABP_IDENTITY_REMOTE_SERVICE_NAME },
    )
  }

  public addClaim(id: string, input: AbpIdentityClaimCreateDto): Promise<void> {
    return this.http.post<void>(`${USERS_URL}/${encodeURIComponent(id)}/claims`, input, {
      apiName: ABP_IDENTITY_REMOTE_SERVICE_NAME,
    })
  }

  public updateClaim(id: string, input: AbpIdentityClaimUpdateDto): Promise<void> {
    return this.http.put<void>(`${USERS_URL}/${encodeURIComponent(id)}/claims`, input, {
      apiName: ABP_IDENTITY_REMOTE_SERVICE_NAME,
    })
  }

  public deleteClaim(id: string, input: AbpIdentityClaimDeleteDto): Promise<void> {
    return this.http.delete<void>(`${USERS_URL}/${encodeURIComponent(id)}/claims`, {
      apiName: ABP_IDENTITY_REMOTE_SERVICE_NAME,
      params: { ...input },
    })
  }

  public changePassword(id: string, input: AbpIdentityUserSetPasswordInput): Promise<void> {
    return this.http.put<void>(`${USERS_URL}/change-password?id=${encodeURIComponent(id)}`, input, {
      apiName: ABP_IDENTITY_REMOTE_SERVICE_NAME,
    })
  }

  public changeTwoFactorEnabled(id: string, input: AbpIdentityTwoFactorEnabledDto): Promise<void> {
    return this.http.put<void>(
      `${USERS_URL}/change-two-factor?id=${encodeURIComponent(id)}`,
      input,
      { apiName: ABP_IDENTITY_REMOTE_SERVICE_NAME },
    )
  }

  public lock(id: string, seconds: number): Promise<void> {
    return this.http.put<void>(
      `${USERS_URL}/${encodeURIComponent(id)}/lock/${encodeURIComponent(String(seconds))}`,
      undefined,
      { apiName: ABP_IDENTITY_REMOTE_SERVICE_NAME },
    )
  }

  public unlock(id: string): Promise<void> {
    return this.http.put<void>(`${USERS_URL}/${encodeURIComponent(id)}/unlock`, undefined, {
      apiName: ABP_IDENTITY_REMOTE_SERVICE_NAME,
    })
  }
}
