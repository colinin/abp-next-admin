import { createToken } from '@abp/core'
import type { AbpDataService } from '../services/data.service'
import type { AbpEmailMessageService } from '../services/email-message.service'
import type { AbpEnterpriseService } from '../services/enterprise.service'
import type { AbpFeedbackAttachmentService } from '../services/feedback-attachment.service'
import type { AbpFeedbackService } from '../services/feedback.service'
import type { AbpGlobalDataService } from '../services/global-data.service'
import type { AbpLayoutService } from '../services/layout.service'
import type { AbpMenuService } from '../services/menu.service'
import type { AbpMyFeedbackService } from '../services/my-feedback.service'
import type { AbpPackageService } from '../services/package.service'
import type { AbpSmsMessageService } from '../services/sms-message.service'
import type { AbpUserFavoriteMenuService } from '../services/user-favorite-menu.service'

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
