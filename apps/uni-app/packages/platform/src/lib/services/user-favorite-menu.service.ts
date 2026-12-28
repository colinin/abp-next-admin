import type { AbpHttp } from '@abp/core'
import { ABP_HTTP, inject, injectable } from '@abp/core'
import { ABP_PLATFORM_REMOTE_SERVICE_NAME } from '../constants'
import type {
  AbpListResultDto,
  AbpUserFavoriteMenuCreateDto,
  AbpUserFavoriteMenuDto,
  AbpUserFavoriteMenuGetListInput,
  AbpUserFavoriteMenuUpdateDto,
} from '../models'

/** 用户常用菜单 HTTP 代理，对应 LINGYUN.Platform.Menus.UserFavoriteMenuController。 */
@injectable()
export class AbpUserFavoriteMenuService {
  public constructor(@inject(ABP_HTTP) private readonly http: AbpHttp) {}

  public create(
    userId: string,
    input: AbpUserFavoriteMenuCreateDto,
  ): Promise<AbpUserFavoriteMenuDto> {
    return this.http.post<AbpUserFavoriteMenuDto>(
      `/api/platform/menus/favorites/${encodeURIComponent(userId)}`,
      input,
      { apiName: ABP_PLATFORM_REMOTE_SERVICE_NAME },
    )
  }

  public createMyFavoriteMenu(
    input: AbpUserFavoriteMenuCreateDto,
  ): Promise<AbpUserFavoriteMenuDto> {
    return this.http.post<AbpUserFavoriteMenuDto>(
      '/api/platform/menus/favorites/my-favorite-menus',
      input,
      { apiName: ABP_PLATFORM_REMOTE_SERVICE_NAME },
    )
  }

  public delete(userId: string, menuId: string): Promise<void> {
    return this.http.delete<void>(
      `/api/platform/menus/favorites/${encodeURIComponent(userId)}/${encodeURIComponent(menuId)}`,
      { apiName: ABP_PLATFORM_REMOTE_SERVICE_NAME },
    )
  }

  public deleteMyFavoriteMenu(menuId: string): Promise<void> {
    return this.http.delete<void>(
      `/api/platform/menus/favorites/my-favorite-menus/${encodeURIComponent(menuId)}`,
      { apiName: ABP_PLATFORM_REMOTE_SERVICE_NAME },
    )
  }

  public getList(
    userId: string,
    input: AbpUserFavoriteMenuGetListInput = {},
  ): Promise<AbpListResultDto<AbpUserFavoriteMenuDto>> {
    return this.http.get<AbpListResultDto<AbpUserFavoriteMenuDto>>(
      `/api/platform/menus/favorites/${encodeURIComponent(userId)}`,
      {
        apiName: ABP_PLATFORM_REMOTE_SERVICE_NAME,
        params: { ...input },
      },
    )
  }

  public getMyFavoriteMenuList(
    input: AbpUserFavoriteMenuGetListInput = {},
  ): Promise<AbpListResultDto<AbpUserFavoriteMenuDto>> {
    return this.http.get<AbpListResultDto<AbpUserFavoriteMenuDto>>(
      '/api/platform/menus/favorites/my-favorite-menus',
      {
        apiName: ABP_PLATFORM_REMOTE_SERVICE_NAME,
        params: { ...input },
      },
    )
  }

  public update(
    userId: string,
    input: AbpUserFavoriteMenuUpdateDto,
  ): Promise<AbpUserFavoriteMenuDto> {
    return this.http.put<AbpUserFavoriteMenuDto>(
      `/api/platform/menus/favorites/${encodeURIComponent(userId)}`,
      input,
      { apiName: ABP_PLATFORM_REMOTE_SERVICE_NAME },
    )
  }

  public updateMyFavoriteMenu(
    input: AbpUserFavoriteMenuUpdateDto,
  ): Promise<AbpUserFavoriteMenuDto> {
    return this.http.put<AbpUserFavoriteMenuDto>(
      '/api/platform/menus/favorites/my-favorite-menus',
      input,
      { apiName: ABP_PLATFORM_REMOTE_SERVICE_NAME },
    )
  }
}
