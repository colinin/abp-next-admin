import { defineAbpModule } from '@abp/core'
import type { AbpModule, AbpProvider } from '@abp/core'
import { AbpDataService } from '../proxies/data.service'
import { AbpEmailMessageService } from '../proxies/email-message.service'
import { AbpEnterpriseService } from '../proxies/enterprise.service'
import { AbpFeedbackAttachmentService } from '../proxies/feedback-attachment.service'
import { AbpFeedbackService } from '../proxies/feedback.service'
import { AbpGlobalDataService } from '../proxies/global-data.service'
import { AbpLayoutService } from '../proxies/layout.service'
import { AbpMenuService } from '../proxies/menu.service'
import { AbpMyFeedbackService } from '../proxies/my-feedback.service'
import { AbpPackageService } from '../proxies/package.service'
import { AbpSmsMessageService } from '../proxies/sms-message.service'
import { AbpUserFavoriteMenuService } from '../proxies/user-favorite-menu.service'
import {
  ABP_DATA,
  ABP_EMAIL_MESSAGE,
  ABP_ENTERPRISE,
  ABP_FEEDBACK,
  ABP_FEEDBACK_ATTACHMENT,
  ABP_GLOBAL_DATA,
  ABP_LAYOUT,
  ABP_MENU,
  ABP_MY_FEEDBACK,
  ABP_PACKAGE,
  ABP_SMS_MESSAGE,
  ABP_USER_FAVORITE_MENU,
} from '../tokens/platform.token'

/**
 * 启用 @abp/platform：数据字典、布局、菜单、收藏菜单、邮件/短信、反馈、
 * 应用包与企业门户的 HTTP 代理。
 *
 * 用法：createAbpApp(provideAbpCore(...), provideAbpPlatform())
 */
export function provideAbpPlatform(): AbpModule {
  const providers: AbpProvider[] = [
    { provide: AbpDataService, useClass: AbpDataService },
    { provide: ABP_DATA, useExisting: AbpDataService },
    { provide: AbpGlobalDataService, useClass: AbpGlobalDataService },
    { provide: ABP_GLOBAL_DATA, useExisting: AbpGlobalDataService },
    { provide: AbpFeedbackService, useClass: AbpFeedbackService },
    { provide: ABP_FEEDBACK, useExisting: AbpFeedbackService },
    { provide: AbpMyFeedbackService, useClass: AbpMyFeedbackService },
    { provide: ABP_MY_FEEDBACK, useExisting: AbpMyFeedbackService },
    { provide: AbpFeedbackAttachmentService, useClass: AbpFeedbackAttachmentService },
    {
      provide: ABP_FEEDBACK_ATTACHMENT,
      useExisting: AbpFeedbackAttachmentService,
    },
    { provide: AbpLayoutService, useClass: AbpLayoutService },
    { provide: ABP_LAYOUT, useExisting: AbpLayoutService },
    { provide: AbpMenuService, useClass: AbpMenuService },
    { provide: ABP_MENU, useExisting: AbpMenuService },
    { provide: AbpUserFavoriteMenuService, useClass: AbpUserFavoriteMenuService },
    {
      provide: ABP_USER_FAVORITE_MENU,
      useExisting: AbpUserFavoriteMenuService,
    },
    { provide: AbpEmailMessageService, useClass: AbpEmailMessageService },
    { provide: ABP_EMAIL_MESSAGE, useExisting: AbpEmailMessageService },
    { provide: AbpSmsMessageService, useClass: AbpSmsMessageService },
    { provide: ABP_SMS_MESSAGE, useExisting: AbpSmsMessageService },
    { provide: AbpPackageService, useClass: AbpPackageService },
    { provide: ABP_PACKAGE, useExisting: AbpPackageService },
    { provide: AbpEnterpriseService, useClass: AbpEnterpriseService },
    { provide: ABP_ENTERPRISE, useExisting: AbpEnterpriseService },
  ]
  return defineAbpModule({ name: '@abp/platform', providers })
}
