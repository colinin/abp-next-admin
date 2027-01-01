import { inject, injectable } from 'tsyringe'
import type {
  AbpApplicationLocalization,
  AbpApplicationLocalizationRequest,
} from '../models/configuration.models'
import type { AbpHttp } from '../models/http.models'
import { ABP_HTTP } from '../tokens/http.token'

/** 调用 ABP 后端的 GET /api/abp/application-localization。 */
@injectable()
export class AbpApplicationLocalizationService {
  public constructor(@inject(ABP_HTTP) private readonly http: AbpHttp) {}

  public get(input: AbpApplicationLocalizationRequest): Promise<AbpApplicationLocalization> {
    return this.http.get<AbpApplicationLocalization>('/api/abp/application-localization', {
      apiName: 'abp',
      params: {
        cultureName: input.cultureName,
        onlyDynamics: Boolean(input.onlyDynamics),
      },
    })
  }
}
