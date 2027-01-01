import { inject, injectable } from 'tsyringe'
import type { AbpFindTenantResult } from '../models/configuration.models'
import type { AbpHttp } from '../models/http.models'
import { ABP_HTTP } from '../tokens/http.token'

/** 调用 ABP 后端的租户查询端点。 */
@injectable()
export class AbpTenantService {
  public constructor(@inject(ABP_HTTP) private readonly http: AbpHttp) {}

  public findTenantByName(name: string): Promise<AbpFindTenantResult> {
    return this.http.get<AbpFindTenantResult>(
      `/api/abp/multi-tenancy/tenants/by-name/${encodeURIComponent(name)}`,
      { apiName: 'abp' },
    )
  }

  public findTenantById(id: string): Promise<AbpFindTenantResult> {
    return this.http.get<AbpFindTenantResult>(
      `/api/abp/multi-tenancy/tenants/by-id/${encodeURIComponent(id)}`,
      { apiName: 'abp' },
    )
  }
}
