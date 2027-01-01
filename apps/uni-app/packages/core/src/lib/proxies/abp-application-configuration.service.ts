import { inject, injectable } from 'tsyringe'
import type {
  AbpApplicationConfiguration,
  AbpApplicationConfigurationRequestOptions,
} from '../models/configuration.models'
import type { AbpHttp } from '../models/http.models'
import { ABP_HTTP } from '../tokens/http.token'

/** 调用 ABP 后端的 GET /api/abp/application-configuration。 */
@injectable()
export class AbpApplicationConfigurationService {
  public constructor(@inject(ABP_HTTP) private readonly http: AbpHttp) {}

  public get(
    options: AbpApplicationConfigurationRequestOptions = {},
  ): Promise<AbpApplicationConfiguration> {
    return this.http.get<AbpApplicationConfiguration>('/api/abp/application-configuration', {
      apiName: 'abp',
      params: {
        includeLocalizationResources: Boolean(options.includeLocalizationResources),
      },
    })
  }
}
