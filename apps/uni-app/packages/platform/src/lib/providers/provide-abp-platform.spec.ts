import { createAbpApp, provideAbpCore, type AbpEnvironment } from '@abp/core'
import { describe, expect, it, vi } from 'vitest'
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
  ABP_PLATFORM_REMOTE_SERVICE_NAME,
  ABP_SMS_MESSAGE,
  ABP_USER_FAVORITE_MENU,
  AbpDataService,
  AbpEmailMessageService,
  AbpEnterpriseService,
  AbpFeedbackAttachmentService,
  AbpFeedbackService,
  AbpGlobalDataService,
  AbpLayoutService,
  AbpMenuService,
  AbpMyFeedbackService,
  AbpPackageService,
  AbpSmsMessageService,
  AbpUserFavoriteMenuService,
  provideAbpPlatform,
} from '../../public-api'

describe('provideAbpPlatform', () => {
  const environment: AbpEnvironment = {
    production: false,
    application: { name: 'ABP' },
    apis: { default: { url: 'https://api.example.com' } },
  }

  it('registers all platform services and tokens in the composition root', () => {
    vi.stubGlobal('uni', {
      getStorageSync: () => '',
      getStorageInfoSync: () => ({ keys: [], currentSize: 0, limitSize: 0 }),
    })
    const app = createAbpApp(provideAbpCore({ environment }), provideAbpPlatform())
    try {
      expect(ABP_PLATFORM_REMOTE_SERVICE_NAME).toBe('Platform')
      expect(app.modules).toEqual(['@abp/core', '@abp/platform'])
      expect(app.resolve(ABP_DATA)).toBeInstanceOf(AbpDataService)
      expect(app.resolve(ABP_DATA)).toBe(app.resolve(AbpDataService))
      expect(app.resolve(ABP_GLOBAL_DATA)).toBeInstanceOf(AbpGlobalDataService)
      expect(app.resolve(ABP_GLOBAL_DATA)).toBe(app.resolve(AbpGlobalDataService))
      expect(app.resolve(ABP_FEEDBACK)).toBeInstanceOf(AbpFeedbackService)
      expect(app.resolve(ABP_FEEDBACK)).toBe(app.resolve(AbpFeedbackService))
      expect(app.resolve(ABP_MY_FEEDBACK)).toBeInstanceOf(AbpMyFeedbackService)
      expect(app.resolve(ABP_MY_FEEDBACK)).toBe(app.resolve(AbpMyFeedbackService))
      expect(app.resolve(ABP_FEEDBACK_ATTACHMENT)).toBeInstanceOf(AbpFeedbackAttachmentService)
      expect(app.resolve(ABP_FEEDBACK_ATTACHMENT)).toBe(app.resolve(AbpFeedbackAttachmentService))
      expect(app.resolve(ABP_LAYOUT)).toBeInstanceOf(AbpLayoutService)
      expect(app.resolve(ABP_LAYOUT)).toBe(app.resolve(AbpLayoutService))
      expect(app.resolve(ABP_MENU)).toBeInstanceOf(AbpMenuService)
      expect(app.resolve(ABP_MENU)).toBe(app.resolve(AbpMenuService))
      expect(app.resolve(ABP_USER_FAVORITE_MENU)).toBeInstanceOf(AbpUserFavoriteMenuService)
      expect(app.resolve(ABP_USER_FAVORITE_MENU)).toBe(app.resolve(AbpUserFavoriteMenuService))
      expect(app.resolve(ABP_EMAIL_MESSAGE)).toBeInstanceOf(AbpEmailMessageService)
      expect(app.resolve(ABP_EMAIL_MESSAGE)).toBe(app.resolve(AbpEmailMessageService))
      expect(app.resolve(ABP_SMS_MESSAGE)).toBeInstanceOf(AbpSmsMessageService)
      expect(app.resolve(ABP_SMS_MESSAGE)).toBe(app.resolve(AbpSmsMessageService))
      expect(app.resolve(ABP_PACKAGE)).toBeInstanceOf(AbpPackageService)
      expect(app.resolve(ABP_PACKAGE)).toBe(app.resolve(AbpPackageService))
      expect(app.resolve(ABP_ENTERPRISE)).toBeInstanceOf(AbpEnterpriseService)
      expect(app.resolve(ABP_ENTERPRISE)).toBe(app.resolve(AbpEnterpriseService))
    } finally {
      app.dispose()
      vi.unstubAllGlobals()
    }
  })
})
