import type { AbpHttp } from '@abp/core'
import { ABP_HTTP, inject, injectable } from '@abp/core'
import { ABP_PLATFORM_REMOTE_SERVICE_NAME } from '../constants'
import type {
  AbpGetMenuInput,
  AbpListResultDto,
  AbpMenuCreateDto,
  AbpMenuDto,
  AbpMenuGetAllInput,
  AbpMenuGetByRoleInput,
  AbpMenuGetByUserInput,
  AbpMenuGetListInput,
  AbpMenuUpdateDto,
  AbpPagedResultDto,
  AbpRoleMenuInput,
  AbpRoleMenuStartupInput,
  AbpUserMenuInput,
  AbpUserMenuStartupInput,
} from '../models'

/**
 * ABP 的模型绑定会把数组查询参数按重复 key 绑定。
 * Alova 的 params 对象不会展开数组，因此这里显式序列化 by-user 查询。
 */
function serializeUserMenuQuery(input: AbpMenuGetByUserInput): string {
  const query = [`userId=${encodeURIComponent(input.userId)}`]
  for (const role of input.roles ?? []) {
    query.push(`roles=${encodeURIComponent(role)}`)
  }
  if (input.framework !== undefined) {
    query.push(`framework=${encodeURIComponent(input.framework)}`)
  }
  return query.join('&')
}

/** 菜单 HTTP 代理，对应 LINGYUN.Platform.Menus.MenuController。 */
@injectable()
export class AbpMenuService {
  public constructor(@inject(ABP_HTTP) private readonly http: AbpHttp) {}

  public getCurrentUserMenus(input: AbpGetMenuInput = {}): Promise<AbpListResultDto<AbpMenuDto>> {
    return this.http.get<AbpListResultDto<AbpMenuDto>>('/api/platform/menus/by-current-user', {
      apiName: ABP_PLATFORM_REMOTE_SERVICE_NAME,
      params: { ...input },
    })
  }

  public get(id: string): Promise<AbpMenuDto> {
    return this.http.get<AbpMenuDto>(`/api/platform/menus/${encodeURIComponent(id)}`, {
      apiName: ABP_PLATFORM_REMOTE_SERVICE_NAME,
    })
  }

  public getAll(input: AbpMenuGetAllInput = {}): Promise<AbpListResultDto<AbpMenuDto>> {
    return this.http.get<AbpListResultDto<AbpMenuDto>>('/api/platform/menus/all', {
      apiName: ABP_PLATFORM_REMOTE_SERVICE_NAME,
      params: { ...input },
    })
  }

  public getList(input: AbpMenuGetListInput = {}): Promise<AbpPagedResultDto<AbpMenuDto>> {
    return this.http.get<AbpPagedResultDto<AbpMenuDto>>('/api/platform/menus', {
      apiName: ABP_PLATFORM_REMOTE_SERVICE_NAME,
      params: { ...input },
    })
  }

  public create(input: AbpMenuCreateDto): Promise<AbpMenuDto> {
    return this.http.post<AbpMenuDto>('/api/platform/menus', input, {
      apiName: ABP_PLATFORM_REMOTE_SERVICE_NAME,
    })
  }

  public update(id: string, input: AbpMenuUpdateDto): Promise<AbpMenuDto> {
    return this.http.put<AbpMenuDto>(`/api/platform/menus/${encodeURIComponent(id)}`, input, {
      apiName: ABP_PLATFORM_REMOTE_SERVICE_NAME,
    })
  }

  public delete(id: string): Promise<void> {
    return this.http.delete<void>(`/api/platform/menus/${encodeURIComponent(id)}`, {
      apiName: ABP_PLATFORM_REMOTE_SERVICE_NAME,
    })
  }

  public setUserMenus(input: AbpUserMenuInput): Promise<void> {
    return this.http.put<void>('/api/platform/menus/by-user', input, {
      apiName: ABP_PLATFORM_REMOTE_SERVICE_NAME,
    })
  }

  public setUserStartup(id: string, input: AbpUserMenuStartupInput): Promise<void> {
    return this.http.put<void>(
      `/api/platform/menus/startup/${encodeURIComponent(id)}/by-user`,
      input,
      { apiName: ABP_PLATFORM_REMOTE_SERVICE_NAME },
    )
  }

  public getUserMenus(input: AbpMenuGetByUserInput): Promise<AbpListResultDto<AbpMenuDto>> {
    const query = serializeUserMenuQuery(input)
    return this.http.get<AbpListResultDto<AbpMenuDto>>(`/api/platform/menus/by-user?${query}`, {
      apiName: ABP_PLATFORM_REMOTE_SERVICE_NAME,
    })
  }

  public getUserMenusByUserId(
    userId: string,
    framework: string,
  ): Promise<AbpListResultDto<AbpMenuDto>> {
    return this.http.get<AbpListResultDto<AbpMenuDto>>(
      `/api/platform/menus/by-user/${encodeURIComponent(userId)}/${encodeURIComponent(framework)}`,
      { apiName: ABP_PLATFORM_REMOTE_SERVICE_NAME },
    )
  }

  public setRoleMenus(input: AbpRoleMenuInput): Promise<void> {
    return this.http.put<void>('/api/platform/menus/by-role', input, {
      apiName: ABP_PLATFORM_REMOTE_SERVICE_NAME,
    })
  }

  public setRoleStartup(id: string, input: AbpRoleMenuStartupInput): Promise<void> {
    return this.http.put<void>(
      `/api/platform/menus/startup/${encodeURIComponent(id)}/by-role`,
      input,
      { apiName: ABP_PLATFORM_REMOTE_SERVICE_NAME },
    )
  }

  public getRoleMenus(input: AbpMenuGetByRoleInput): Promise<AbpListResultDto<AbpMenuDto>> {
    return this.http.get<AbpListResultDto<AbpMenuDto>>('/api/platform/menus/by-role', {
      apiName: ABP_PLATFORM_REMOTE_SERVICE_NAME,
      params: { ...input },
    })
  }

  public getRoleMenusByRole(
    role: string,
    framework: string,
  ): Promise<AbpListResultDto<AbpMenuDto>> {
    return this.http.get<AbpListResultDto<AbpMenuDto>>(
      `/api/platform/menus/by-role/${encodeURIComponent(role)}/${encodeURIComponent(framework)}`,
      { apiName: ABP_PLATFORM_REMOTE_SERVICE_NAME },
    )
  }
}
