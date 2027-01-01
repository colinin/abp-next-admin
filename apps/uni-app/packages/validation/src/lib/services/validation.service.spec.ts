import { createAbpApp, provideAbpCore, type AbpEnvironment } from '@abp/core'
import { provideAbpI18n } from '@abp/i18n'
import { createI18n } from 'vue-i18n'
import { describe, expect, it, vi } from 'vitest'
import { ABP_VALIDATION, ValidationEnum, provideAbpValidation } from '../../public-api'

const environment: AbpEnvironment = {
  production: false,
  application: { name: 'ABP' },
  apis: { default: { url: 'https://api.example.com' } },
}

function createValidationApp(locale = 'zh-CN') {
  const vueI18n = createI18n({
    legacy: false,
    locale,
    fallbackLocale: 'zh-CN',
    messages: {
      'zh-CN': {},
      'en-US': {},
    },
  })
  vi.stubGlobal('uni', {
    getStorageSync: () => '',
    setStorageSync: () => undefined,
    getStorageInfoSync: () => ({ keys: [], currentSize: 0, limitSize: 0 }),
    setLocale: () => undefined,
  })
  const app = createAbpApp(
    provideAbpCore({ environment }),
    provideAbpI18n({ i18n: vueI18n }),
    provideAbpValidation({ i18n: vueI18n }),
  )
  return { app, vueI18n }
}

describe('AbpValidationService', () => {
  it('registers localized messages and validates fields through a wd-form schema', async () => {
    const { app, vueI18n } = createValidationApp()
    try {
      const validation = app.resolve(ABP_VALIDATION)
      const schema = validation.createFormSchema<{
        userName: string
        email: string
        password: string
        phoneNumber: string
      }>({
        userName: validation.fieldRequired({ name: '用户名' }),
        email: [
          ...validation.fieldRequired({ name: '邮箱' }),
          ...validation.fieldDoNotValidEmailAddress({ name: '邮箱' }),
        ],
        password: validation.fieldRequired({ name: '密码' }),
        phoneNumber: validation.fieldDoNotValidPhoneNumber({ name: '手机号' }),
      })

      expect(schema.isRequired('userName')).toBe(true)
      expect(schema.isRequired('phoneNumber')).toBe(false)
      expect(schema.isRequired('name')).toBeUndefined()

      await expect(
        schema.validate({
          userName: '',
          email: '',
          password: '',
          phoneNumber: '',
        }),
      ).resolves.toEqual([
        { path: ['userName'], message: '用户名不能为空。' },
        { path: ['email'], message: '邮箱不能为空。' },
        { path: ['password'], message: '密码不能为空。' },
      ])

      await expect(
        schema.validate({
          userName: 'admin',
          email: 'not-an-email',
          password: 'P@ssw0rd!',
          phoneNumber: '',
        }),
      ).resolves.toEqual([{ path: ['email'], message: '邮箱不是有效的邮箱地址。' }])

      await expect(
        schema.validate({
          userName: 'admin',
          email: ' admin@example.com ',
          password: 'P@ssw0rd!',
          phoneNumber: '',
        }),
      ).resolves.toEqual([])

      const passwordRules = validation.fieldRequired({ name: '密码' })
      await expect(validation.validateValue('', passwordRules)).resolves.toBe('密码不能为空。')
      await expect(validation.validateValue('P@ssw0rd!', passwordRules)).resolves.toBeUndefined()

      expect(validation.mapEnumValidMessage(ValidationEnum.FieldRequired, ['邮箱'])).toBe(
        '邮箱不能为空。',
      )
      vueI18n.global.locale.value = 'en-US'
      expect(validation.mapEnumValidMessage(ValidationEnum.FieldRequired, ['Email'])).toBe(
        'The Email field is required.',
      )
      expect(validation.mapEnumValidMessage(ValidationEnum.ThisFieldIsRequired)).toBe(
        'This field is required.',
      )
    } finally {
      app.dispose()
      vi.unstubAllGlobals()
    }
  })

  it('runs built-in and custom validation rules', async () => {
    const { app } = createValidationApp()
    try {
      const validation = app.resolve(ABP_VALIDATION)

      await expect(
        validation.validateValue(
          'ABC',
          validation.fieldMustMatchRegularExpression({
            name: '编码',
            expression: '^[A-Z]{3}$',
          }),
        ),
      ).resolves.toBeUndefined()
      await expect(
        validation.validateValue(
          'abc',
          validation.fieldMustMatchRegularExpression({
            name: '编码',
            expression: '^[A-Z]{3}$',
          }),
        ),
      ).resolves.toBe('字段编码必须匹配正则表达式“^[A-Z]{3}$”。')

      const codeLengthRules = validation.fieldMustBeStringWithMinimumLengthAndMaximumLength({
        name: '编码',
        minimum: 3,
        maximum: 5,
      })
      await expect(validation.validateValue('ABC', codeLengthRules)).resolves.toBeUndefined()
      await expect(validation.validateValue('AB', codeLengthRules)).resolves.toBe(
        '字段编码必须是最小长度为3、最大长度为5的字符串。',
      )

      const ageRules = validation.fieldMustBeBetween({ name: '年龄', start: 18, end: 60 })
      await expect(validation.validateValue(20, ageRules)).resolves.toBeUndefined()
      await expect(validation.validateValue(61, ageRules)).resolves.toBe(
        '字段年龄必须在18和60之间。',
      )

      const avatarRules = validation.fieldOnlyAcceptsFilesExtensions({
        name: '头像',
        value: 'png,jpg',
      })
      await expect(validation.validateValue('avatar.png', avatarRules)).resolves.toBeUndefined()
      await expect(validation.validateValue('avatar.gif', avatarRules)).resolves.toBe(
        '字段头像只允许以下扩展名的文件：png,jpg',
      )

      const confirmRules = validation.doNotMatch({
        name: '密码',
        matchField: '确认密码',
        matchValue: 'secret',
      })
      await expect(validation.validateValue('secret', confirmRules)).resolves.toBeUndefined()
      await expect(validation.validateValue('other', confirmRules)).resolves.toBe(
        '“密码”与“确认密码”不匹配。',
      )

      const asyncRules = validation.defineValidator({
        name: '编码',
        message: '编码不可用。',
        validator: async (value) => value !== 'BLOCK',
      })
      await expect(validation.validateValue('OK', asyncRules)).resolves.toBeUndefined()
      await expect(validation.validateValue('BLOCK', asyncRules)).resolves.toBe('编码不可用。')

      await expect(
        validation.validateValue('', validation.fieldDoNotValidEmailAddress({ name: '邮箱' })),
      ).resolves.toBeUndefined()
      await expect(
        validation.validateValue(
          '13800000000',
          validation.fieldDoNotValidPhoneNumber({ name: '手机号' }),
        ),
      ).resolves.toBeUndefined()
      await expect(
        validation.validateValue(
          'https://example.com/path',
          validation.fieldDoNotValidFullyQualifiedUrl({ name: '网址' }),
        ),
      ).resolves.toBeUndefined()
      await expect(
        validation.validateValue(
          '4111 1111 1111 1111',
          validation.fieldDoNotValidCreditCardNumber({ name: '卡号' }),
        ),
      ).resolves.toBeUndefined()
    } finally {
      app.dispose()
      vi.unstubAllGlobals()
    }
  })
})
