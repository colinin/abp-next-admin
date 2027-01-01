import type { AbpHttp, ListResultDto } from '@abp/core'
import { ABP_HTTP, inject, injectable } from '@abp/core'
import { ABP_IDENTITY_REMOTE_SERVICE_NAME } from '../constants'
import type {
  AbpIdentityRoleDataDto,
  AbpIdentityRoleLookupCountInput,
  AbpIdentityRoleLookupSearchInput,
  AbpIdentityUserDataDto,
  AbpIdentityUserLookupCountInput,
  AbpIdentityUserLookupSearchInput,
} from '../models'

const USER_INTEGRATION_URL = '/integration-api/identity/users'

function serializeRepeatedQuery(name: string, values: readonly string[]): string {
  return values.map((value) => `${name}=${encodeURIComponent(value)}`).join('&')
}

function appendQuery(url: string, query: string): string {
  return query ? `${url}?${query}` : url
}

/** ABP Identity 用户集成控制器 HTTP 代理。 */
@injectable()
export class AbpIdentityUserIntegrationService {
  public constructor(@inject(ABP_HTTP) private readonly http: AbpHttp) {}

  public getRoleNames(id: string): Promise<string[]> {
    return this.http.get<string[]>(`${USER_INTEGRATION_URL}/${encodeURIComponent(id)}/role-names`, {
      apiName: ABP_IDENTITY_REMOTE_SERVICE_NAME,
    })
  }

  public findById(id: string): Promise<AbpIdentityUserDataDto> {
    return this.http.get<AbpIdentityUserDataDto>(
      `${USER_INTEGRATION_URL}/${encodeURIComponent(id)}`,
      { apiName: ABP_IDENTITY_REMOTE_SERVICE_NAME },
    )
  }

  public findByUsername(userName: string): Promise<AbpIdentityUserDataDto> {
    return this.http.get<AbpIdentityUserDataDto>(
      `${USER_INTEGRATION_URL}/by-username/${encodeURIComponent(userName)}`,
      { apiName: ABP_IDENTITY_REMOTE_SERVICE_NAME },
    )
  }

  public search(
    input: AbpIdentityUserLookupSearchInput = {},
  ): Promise<ListResultDto<AbpIdentityUserDataDto>> {
    return this.http.get<ListResultDto<AbpIdentityUserDataDto>>(`${USER_INTEGRATION_URL}/search`, {
      apiName: ABP_IDENTITY_REMOTE_SERVICE_NAME,
      params: { ...input },
    })
  }

  public searchByIds(ids: readonly string[]): Promise<ListResultDto<AbpIdentityUserDataDto>> {
    return this.http.get<ListResultDto<AbpIdentityUserDataDto>>(
      appendQuery(`${USER_INTEGRATION_URL}/search/by-ids`, serializeRepeatedQuery('ids', ids)),
      { apiName: ABP_IDENTITY_REMOTE_SERVICE_NAME },
    )
  }

  public count(input: AbpIdentityUserLookupCountInput = {}): Promise<number> {
    return this.http.get<number>(`${USER_INTEGRATION_URL}/count`, {
      apiName: ABP_IDENTITY_REMOTE_SERVICE_NAME,
      params: { ...input },
    })
  }

  public searchRoles(
    input: AbpIdentityRoleLookupSearchInput = {},
  ): Promise<ListResultDto<AbpIdentityRoleDataDto>> {
    return this.http.get<ListResultDto<AbpIdentityRoleDataDto>>(
      `${USER_INTEGRATION_URL}/search/roles`,
      {
        apiName: ABP_IDENTITY_REMOTE_SERVICE_NAME,
        params: { ...input },
      },
    )
  }

  public searchRolesByNames(
    names: readonly string[],
  ): Promise<ListResultDto<AbpIdentityRoleDataDto>> {
    return this.http.get<ListResultDto<AbpIdentityRoleDataDto>>(
      appendQuery(
        `${USER_INTEGRATION_URL}/search/roles/by-names`,
        serializeRepeatedQuery('names', names),
      ),
      { apiName: ABP_IDENTITY_REMOTE_SERVICE_NAME },
    )
  }

  public countRoles(input: AbpIdentityRoleLookupCountInput = {}): Promise<number> {
    return this.http.get<number>(`${USER_INTEGRATION_URL}/count/roles`, {
      apiName: ABP_IDENTITY_REMOTE_SERVICE_NAME,
      params: { ...input },
    })
  }
}
