import { createToken } from '@abp/core'
import type { AbpDataService } from '../proxies/data.service'
import type { AbpEmailMessageService } from '../proxies/email-message.service'
import type { AbpEnterpriseService } from '../proxies/enterprise.service'
import type { AbpFeedbackAttachmentService } from '../proxies/feedback-attachment.service'
import type { AbpFeedbackService } from '../proxies/feedback.service'
import type { AbpGlobalDataService } from '../proxies/global-data.service'
import type { AbpLayoutService } from '../proxies/layout.service'
import type { AbpMenuService } from '../proxies/menu.service'
import type { AbpMyFeedbackService } from '../proxies/my-feedback.service'
import type { AbpPackageService } from '../proxies/package.service'
import type { AbpSmsMessageService } from '../proxies/sms-message.service'
import type { AbpUserFavoriteMenuService } from '../proxies/user-favorite-menu.service'

export const ABP_DATA = createToken<AbpDataService>('platform.data')
export const ABP_GLOBAL_DATA = createToken<AbpGlobalDataService>('platform.global-data')
export const ABP_FEEDBACK = createToken<AbpFeedbackService>('platform.feedback')
export const ABP_MY_FEEDBACK = createToken<AbpMyFeedbackService>('platform.my-feedback')
export const ABP_FEEDBACK_ATTACHMENT = createToken<AbpFeedbackAttachmentService>(
  'platform.feedback-attachment',
)
export const ABP_LAYOUT = createToken<AbpLayoutService>('platform.layout')
export const ABP_MENU = createToken<AbpMenuService>('platform.menu')
export const ABP_USER_FAVORITE_MENU = createToken<AbpUserFavoriteMenuService>(
  'platform.user-favorite-menu',
)
export const ABP_EMAIL_MESSAGE = createToken<AbpEmailMessageService>('platform.email-message')
export const ABP_SMS_MESSAGE = createToken<AbpSmsMessageService>('platform.sms-message')
export const ABP_PACKAGE = createToken<AbpPackageService>('platform.package')
export const ABP_ENTERPRISE = createToken<AbpEnterpriseService>('platform.enterprise')
