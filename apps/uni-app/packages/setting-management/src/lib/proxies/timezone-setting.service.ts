import type { AbpHttp } from '@abp/core'
import { ABP_HTTP, inject, injectable } from '@abp/core'
import { ABP_SETTING_MANAGEMENT_REMOTE_SERVICE_NAME } from '../constants'
import type { AbpTimeZone } from '../models/timezone.models'

@injectable()
export class AbpTimezoneSettingService {
  public constructor(@inject(ABP_HTTP) private readonly http: AbpHttp) {}

  public getTimeZone(): Promise<string> {
    return this.http.get<string>('/api/setting-management/timezone', {
      apiName: ABP_SETTING_MANAGEMENT_REMOTE_SERVICE_NAME,
    })
  }

  public getMyTimeZone(): Promise<string> {
    return this.http.get<string>('/api/setting-management/timezone/my-timezone', {
      apiName: ABP_SETTING_MANAGEMENT_REMOTE_SERVICE_NAME,
    })
  }

  public getTimeZones(): Promise<AbpTimeZone[]> {
    return this.http.get<AbpTimeZone[]>('/api/setting-management/timezone/timezones', {
      apiName: ABP_SETTING_MANAGEMENT_REMOTE_SERVICE_NAME,
    })
  }

  public setMyTimeZone(timezone: string): Promise<void> {
    return this.http.post(
      `/api/setting-management/timezone/my-timezone?timezone=${encodeURIComponent(timezone)}`,
      undefined,
      { apiName: ABP_SETTING_MANAGEMENT_REMOTE_SERVICE_NAME },
    )
  }

  public update(timezone: string): Promise<void> {
    return this.http.post(
      `/api/setting-management/timezone?timezone=${encodeURIComponent(timezone)}`,
      undefined,
      { apiName: ABP_SETTING_MANAGEMENT_REMOTE_SERVICE_NAME },
    )
  }
}
