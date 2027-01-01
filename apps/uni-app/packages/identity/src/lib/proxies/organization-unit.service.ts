import type {
  AbpHttp,
  ListResultDto,
  PagedAndSortedResultRequestDto,
  PagedResultDto,
} from '@abp/core'
import { ABP_HTTP, inject, injectable } from '@abp/core'
import { ABP_IDENTITY_REMOTE_SERVICE_NAME } from '../constants'
import type {
  AbpIdentityOrganizationUnitAddRoleDto,
  AbpIdentityOrganizationUnitAddUserDto,
  AbpIdentityOrganizationUnitCreateDto,
  AbpIdentityOrganizationUnitDto,
  AbpIdentityOrganizationUnitGetChildrenInput,
  AbpIdentityOrganizationUnitGetListInput,
  AbpIdentityOrganizationUnitGetUnaddedRoleInput,
  AbpIdentityOrganizationUnitGetUnaddedUserInput,
  AbpIdentityOrganizationUnitMoveDto,
  AbpIdentityOrganizationUnitUpdateDto,
  AbpIdentityRoleDto,
  AbpIdentityUserDto,
  AbpIdentityUserGetListInput,
} from '../models'

const ORGANIZATION_UNITS_URL = '/api/identity/organization-units'

/** LINGYUN Identity 组织单元控制器 HTTP 代理。 */
@injectable()
export class AbpIdentityOrganizationUnitService {
  public constructor(@inject(ABP_HTTP) private readonly http: AbpHttp) {}

  public create(
    input: AbpIdentityOrganizationUnitCreateDto,
  ): Promise<AbpIdentityOrganizationUnitDto> {
    return this.http.post<AbpIdentityOrganizationUnitDto>(ORGANIZATION_UNITS_URL, input, {
      apiName: ABP_IDENTITY_REMOTE_SERVICE_NAME,
    })
  }

  public delete(id: string): Promise<void> {
    return this.http.delete<void>(`${ORGANIZATION_UNITS_URL}/${encodeURIComponent(id)}`, {
      apiName: ABP_IDENTITY_REMOTE_SERVICE_NAME,
    })
  }

  public findChildren(
    input: AbpIdentityOrganizationUnitGetChildrenInput,
  ): Promise<ListResultDto<AbpIdentityOrganizationUnitDto>> {
    return this.http.get<ListResultDto<AbpIdentityOrganizationUnitDto>>(
      `${ORGANIZATION_UNITS_URL}/find-children`,
      {
        apiName: ABP_IDENTITY_REMOTE_SERVICE_NAME,
        params: { ...input },
      },
    )
  }

  public get(id: string): Promise<AbpIdentityOrganizationUnitDto> {
    return this.http.get<AbpIdentityOrganizationUnitDto>(
      `${ORGANIZATION_UNITS_URL}/${encodeURIComponent(id)}`,
      { apiName: ABP_IDENTITY_REMOTE_SERVICE_NAME },
    )
  }

  public getRootList(): Promise<ListResultDto<AbpIdentityOrganizationUnitDto>> {
    return this.http.get<ListResultDto<AbpIdentityOrganizationUnitDto>>(
      `${ORGANIZATION_UNITS_URL}/root-node`,
      { apiName: ABP_IDENTITY_REMOTE_SERVICE_NAME },
    )
  }

  public getLastChildOrNull(parentId?: string): Promise<AbpIdentityOrganizationUnitDto | null> {
    return this.http.get<AbpIdentityOrganizationUnitDto | null>(
      `${ORGANIZATION_UNITS_URL}/last-children`,
      {
        apiName: ABP_IDENTITY_REMOTE_SERVICE_NAME,
        params: { parentId },
      },
    )
  }

  public getAll(): Promise<ListResultDto<AbpIdentityOrganizationUnitDto>> {
    return this.http.get<ListResultDto<AbpIdentityOrganizationUnitDto>>(
      `${ORGANIZATION_UNITS_URL}/all`,
      { apiName: ABP_IDENTITY_REMOTE_SERVICE_NAME },
    )
  }

  public getList(
    input: AbpIdentityOrganizationUnitGetListInput = {},
  ): Promise<PagedResultDto<AbpIdentityOrganizationUnitDto>> {
    return this.http.get<PagedResultDto<AbpIdentityOrganizationUnitDto>>(ORGANIZATION_UNITS_URL, {
      apiName: ABP_IDENTITY_REMOTE_SERVICE_NAME,
      params: { ...input },
    })
  }

  public getRoleNames(id: string): Promise<ListResultDto<string>> {
    return this.http.get<ListResultDto<string>>(
      `${ORGANIZATION_UNITS_URL}/${encodeURIComponent(id)}/role-names`,
      { apiName: ABP_IDENTITY_REMOTE_SERVICE_NAME },
    )
  }

  public getUnaddedRoles(
    id: string,
    input: AbpIdentityOrganizationUnitGetUnaddedRoleInput = {},
  ): Promise<PagedResultDto<AbpIdentityRoleDto>> {
    return this.http.get<PagedResultDto<AbpIdentityRoleDto>>(
      `${ORGANIZATION_UNITS_URL}/${encodeURIComponent(id)}/unadded-roles`,
      {
        apiName: ABP_IDENTITY_REMOTE_SERVICE_NAME,
        params: { ...input },
      },
    )
  }

  public getRoles(
    id: string,
    input: PagedAndSortedResultRequestDto = {},
  ): Promise<PagedResultDto<AbpIdentityRoleDto>> {
    return this.http.get<PagedResultDto<AbpIdentityRoleDto>>(
      `${ORGANIZATION_UNITS_URL}/${encodeURIComponent(id)}/roles`,
      {
        apiName: ABP_IDENTITY_REMOTE_SERVICE_NAME,
        params: { ...input },
      },
    )
  }

  public getUnaddedUsers(
    id: string,
    input: AbpIdentityOrganizationUnitGetUnaddedUserInput = {},
  ): Promise<PagedResultDto<AbpIdentityUserDto>> {
    return this.http.get<PagedResultDto<AbpIdentityUserDto>>(
      `${ORGANIZATION_UNITS_URL}/${encodeURIComponent(id)}/unadded-users`,
      {
        apiName: ABP_IDENTITY_REMOTE_SERVICE_NAME,
        params: { ...input },
      },
    )
  }

  public getUsers(
    id: string,
    input: AbpIdentityUserGetListInput = {},
  ): Promise<PagedResultDto<AbpIdentityUserDto>> {
    return this.http.get<PagedResultDto<AbpIdentityUserDto>>(
      `${ORGANIZATION_UNITS_URL}/${encodeURIComponent(id)}/users`,
      {
        apiName: ABP_IDENTITY_REMOTE_SERVICE_NAME,
        params: { ...input },
      },
    )
  }

  public addUsers(id: string, input: AbpIdentityOrganizationUnitAddUserDto): Promise<void> {
    return this.http.post<void>(
      `${ORGANIZATION_UNITS_URL}/${encodeURIComponent(id)}/users`,
      input,
      { apiName: ABP_IDENTITY_REMOTE_SERVICE_NAME },
    )
  }

  public addRoles(id: string, input: AbpIdentityOrganizationUnitAddRoleDto): Promise<void> {
    return this.http.post<void>(
      `${ORGANIZATION_UNITS_URL}/${encodeURIComponent(id)}/roles`,
      input,
      { apiName: ABP_IDENTITY_REMOTE_SERVICE_NAME },
    )
  }

  public move(id: string, input: AbpIdentityOrganizationUnitMoveDto): Promise<void> {
    return this.http.put<void>(`${ORGANIZATION_UNITS_URL}/${encodeURIComponent(id)}/move`, input, {
      apiName: ABP_IDENTITY_REMOTE_SERVICE_NAME,
    })
  }

  public update(
    id: string,
    input: AbpIdentityOrganizationUnitUpdateDto,
  ): Promise<AbpIdentityOrganizationUnitDto> {
    return this.http.put<AbpIdentityOrganizationUnitDto>(
      `${ORGANIZATION_UNITS_URL}/${encodeURIComponent(id)}`,
      input,
      { apiName: ABP_IDENTITY_REMOTE_SERVICE_NAME },
    )
  }
}
