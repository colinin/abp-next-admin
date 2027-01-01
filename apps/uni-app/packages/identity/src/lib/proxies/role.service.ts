import type { AbpHttp, ListResultDto, PagedResultDto } from '@abp/core'
import { ABP_HTTP, inject, injectable } from '@abp/core'
import { ABP_IDENTITY_REMOTE_SERVICE_NAME } from '../constants'
import type {
  AbpIdentityClaimCreateDto,
  AbpIdentityClaimDeleteDto,
  AbpIdentityClaimDto,
  AbpIdentityClaimUpdateDto,
  AbpIdentityOrganizationUnitDto,
  AbpIdentityRoleCreateDto,
  AbpIdentityRoleDto,
  AbpIdentityRoleGetListInput,
  AbpIdentityRoleOrganizationUnitUpdateDto,
  AbpIdentityRoleUpdateDto,
} from '../models'

const ROLES_URL = '/api/identity/roles'

/** ABP Identity 与 LINGYUN Identity 角色控制器 HTTP 代理。 */
@injectable()
export class AbpIdentityRoleService {
  public constructor(@inject(ABP_HTTP) private readonly http: AbpHttp) {}

  public getAll(): Promise<ListResultDto<AbpIdentityRoleDto>> {
    return this.http.get<ListResultDto<AbpIdentityRoleDto>>(`${ROLES_URL}/all`, {
      apiName: ABP_IDENTITY_REMOTE_SERVICE_NAME,
    })
  }

  public getList(
    input: AbpIdentityRoleGetListInput = {},
  ): Promise<PagedResultDto<AbpIdentityRoleDto>> {
    return this.http.get<PagedResultDto<AbpIdentityRoleDto>>(ROLES_URL, {
      apiName: ABP_IDENTITY_REMOTE_SERVICE_NAME,
      params: { ...input },
    })
  }

  public get(id: string): Promise<AbpIdentityRoleDto> {
    return this.http.get<AbpIdentityRoleDto>(`${ROLES_URL}/${encodeURIComponent(id)}`, {
      apiName: ABP_IDENTITY_REMOTE_SERVICE_NAME,
    })
  }

  public create(input: AbpIdentityRoleCreateDto): Promise<AbpIdentityRoleDto> {
    return this.http.post<AbpIdentityRoleDto>(ROLES_URL, input, {
      apiName: ABP_IDENTITY_REMOTE_SERVICE_NAME,
    })
  }

  public update(id: string, input: AbpIdentityRoleUpdateDto): Promise<AbpIdentityRoleDto> {
    return this.http.put<AbpIdentityRoleDto>(`${ROLES_URL}/${encodeURIComponent(id)}`, input, {
      apiName: ABP_IDENTITY_REMOTE_SERVICE_NAME,
    })
  }

  public delete(id: string): Promise<void> {
    return this.http.delete<void>(`${ROLES_URL}/${encodeURIComponent(id)}`, {
      apiName: ABP_IDENTITY_REMOTE_SERVICE_NAME,
    })
  }

  public getOrganizationUnits(id: string): Promise<ListResultDto<AbpIdentityOrganizationUnitDto>> {
    return this.http.get<ListResultDto<AbpIdentityOrganizationUnitDto>>(
      `${ROLES_URL}/${encodeURIComponent(id)}/organization-units`,
      { apiName: ABP_IDENTITY_REMOTE_SERVICE_NAME },
    )
  }

  public setOrganizationUnits(
    id: string,
    input: AbpIdentityRoleOrganizationUnitUpdateDto,
  ): Promise<void> {
    return this.http.put<void>(`${ROLES_URL}/${encodeURIComponent(id)}/organization-units`, input, {
      apiName: ABP_IDENTITY_REMOTE_SERVICE_NAME,
    })
  }

  public removeOrganizationUnit(id: string, ouId: string): Promise<void> {
    return this.http.delete<void>(
      `${ROLES_URL}/${encodeURIComponent(id)}/organization-units/${encodeURIComponent(ouId)}`,
      { apiName: ABP_IDENTITY_REMOTE_SERVICE_NAME },
    )
  }

  public getClaims(id: string): Promise<ListResultDto<AbpIdentityClaimDto>> {
    return this.http.get<ListResultDto<AbpIdentityClaimDto>>(
      `${ROLES_URL}/${encodeURIComponent(id)}/claims`,
      { apiName: ABP_IDENTITY_REMOTE_SERVICE_NAME },
    )
  }

  public addClaim(id: string, input: AbpIdentityClaimCreateDto): Promise<void> {
    return this.http.post<void>(`${ROLES_URL}/${encodeURIComponent(id)}/claims`, input, {
      apiName: ABP_IDENTITY_REMOTE_SERVICE_NAME,
    })
  }

  public updateClaim(id: string, input: AbpIdentityClaimUpdateDto): Promise<void> {
    return this.http.put<void>(`${ROLES_URL}/${encodeURIComponent(id)}/claims`, input, {
      apiName: ABP_IDENTITY_REMOTE_SERVICE_NAME,
    })
  }

  public deleteClaim(id: string, input: AbpIdentityClaimDeleteDto): Promise<void> {
    return this.http.delete<void>(`${ROLES_URL}/${encodeURIComponent(id)}/claims`, {
      apiName: ABP_IDENTITY_REMOTE_SERVICE_NAME,
      params: { ...input },
    })
  }
}
