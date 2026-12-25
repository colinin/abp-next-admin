import type { AbpCoreOptions } from '../models/core.models'
import type { AbpModule } from '../models/module.models'
import {
  AbpApplicationConfigurationService,
  AbpApplicationLocalizationService,
  AbpTenantService,
} from '../clients'
import { buildInterceptorProviders } from '../interceptors'
import { AlovaHttpService } from '../services/alova-http.service'
import { AbpConfigStateService } from '../services/config-state.service'
import { AbpEnvironmentService } from '../services/environment.service'
import { AbpHtmlEncodingService } from '../services/html-encoding.service'
import { AbpHttpErrorReporterService } from '../services/http-error-reporter.service'
import { AbpInternetConnectionService } from '../services/internet-connection.service'
import { AbpLocalizationService } from '../services/localization.service'
import { AbpMultiTenancyService } from '../services/multi-tenancy.service'
import { AbpPermissionService } from '../services/permission.service'
import { AbpSessionStateService } from '../services/session-state.service'
import { SystemClock } from '../services/system-clock.service'
import { AbpTimeService } from '../services/time.service'
import { AbpTimezoneService } from '../services/timezone.service'
import { UniStorageService } from '../services/uni-storage.service'
import { ABP_CLOCK } from '../tokens/clock.token'
import { ABP_CONFIG_STATE } from '../tokens/config-state.token'
import { ABP_CORE_OPTIONS } from '../tokens/core-options.token'
import { ABP_ENVIRONMENT } from '../tokens/environment.token'
import { ABP_HTML_ENCODING } from '../tokens/html-encoding.token'
import { ABP_HTTP } from '../tokens/http.token'
import { ABP_HTTP_ERROR_REPORTER } from '../tokens/http-error-reporter.token'
import { ABP_INTERNET_CONNECTION } from '../tokens/internet-connection.token'
import { ABP_LOCALIZATION } from '../tokens/localization.token'
import { ABP_MULTI_TENANCY } from '../tokens/multi-tenancy.token'
import { ABP_PERMISSION } from '../tokens/permission.token'
import { ABP_SESSION_STATE } from '../tokens/session-state.token'
import { ABP_STORAGE } from '../tokens/storage.token'
import { ABP_TIME } from '../tokens/time.token'
import { ABP_TIMEZONE } from '../tokens/timezone.token'
import { defineAbpModule } from './define-abp-module'

/**
 * 启用 ABP core 的默认能力：基础服务、配置/会话/权限/本地化、网络与时间，以及 Alova HTTP。
 * 主应用可以把它与其他模块一起传给 createAbpApp()。
 */
export function provideAbpCore(options: AbpCoreOptions = {}): AbpModule {
  return defineAbpModule({
    name: '@abp/core',
    providers: [
      { provide: ABP_CORE_OPTIONS, useValue: options },

      { provide: AbpHttpErrorReporterService, useClass: AbpHttpErrorReporterService },
      { provide: ABP_HTTP_ERROR_REPORTER, useExisting: AbpHttpErrorReporterService },
      { provide: SystemClock, useClass: SystemClock },
      { provide: ABP_CLOCK, useExisting: SystemClock },
      { provide: UniStorageService, useClass: UniStorageService },
      { provide: ABP_STORAGE, useExisting: UniStorageService },
      { provide: AbpEnvironmentService, useClass: AbpEnvironmentService },
      { provide: ABP_ENVIRONMENT, useExisting: AbpEnvironmentService },
      { provide: AbpHtmlEncodingService, useClass: AbpHtmlEncodingService },
      { provide: ABP_HTML_ENCODING, useExisting: AbpHtmlEncodingService },
      {
        provide: AbpInternetConnectionService,
        useClass: AbpInternetConnectionService,
      },
      { provide: ABP_INTERNET_CONNECTION, useExisting: AbpInternetConnectionService },

      ...buildInterceptorProviders(options.interceptors),
      { provide: AlovaHttpService, useClass: AlovaHttpService },
      { provide: ABP_HTTP, useExisting: AlovaHttpService },

      { provide: AbpApplicationConfigurationService, useClass: AbpApplicationConfigurationService },
      { provide: AbpApplicationLocalizationService, useClass: AbpApplicationLocalizationService },
      { provide: AbpTenantService, useClass: AbpTenantService },

      { provide: AbpSessionStateService, useClass: AbpSessionStateService },
      { provide: ABP_SESSION_STATE, useExisting: AbpSessionStateService },
      { provide: AbpConfigStateService, useClass: AbpConfigStateService },
      { provide: ABP_CONFIG_STATE, useExisting: AbpConfigStateService },
      { provide: AbpPermissionService, useClass: AbpPermissionService },
      { provide: ABP_PERMISSION, useExisting: AbpPermissionService },
      { provide: AbpLocalizationService, useClass: AbpLocalizationService },
      { provide: ABP_LOCALIZATION, useExisting: AbpLocalizationService },
      { provide: AbpMultiTenancyService, useClass: AbpMultiTenancyService },
      { provide: ABP_MULTI_TENANCY, useExisting: AbpMultiTenancyService },
      { provide: AbpTimezoneService, useClass: AbpTimezoneService },
      { provide: ABP_TIMEZONE, useExisting: AbpTimezoneService },
      { provide: AbpTimeService, useClass: AbpTimeService },
      { provide: ABP_TIME, useExisting: AbpTimeService },
    ],
  })
}
