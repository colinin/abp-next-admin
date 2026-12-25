import { ABP_HTTP } from '@abp/core'
import type { AbpHttp, AbpNameValue } from '@abp/core'
import { inject, injectable } from 'tsyringe'
import { ABP_ACCOUNT_REMOTE_SERVICE_NAME } from '../constants'
import type {
  AbpConfirmUserEmailInput,
  AbpGetTwoFactorProvidersInput,
  AbpPhoneRegisterDto,
  AbpPhoneResetPasswordDto,
  AbpRegisterDto,
  AbpResetPasswordDto,
  AbpSendEmailRegisterCodeDto,
  AbpSendEmailSigninCodeDto,
  AbpSendPasswordResetCodeDto,
  AbpSendPhoneRegisterCodeDto,
  AbpSendPhoneResetPasswordCodeDto,
  AbpSendPhoneSigninCodeDto,
  AbpSendUserEmailConfirmCodeDto,
  AbpVerifyEmailRegisterCodeInput,
  AbpVerifyPasswordResetTokenInput,
  AbpWeChatRegisterDto,
} from '../models'
import type { AbpIdentityUserDto, AbpListResultDto } from '../models'

/**
 * 账户生命周期 HTTP 代理：Volo.Abp.Account + LINGYUN.Abp.Account 的公共 actions。
 * Angular 的 Web login/logout proxy 不在本包中，当前宿主使用 OAuth/OIDC。
 */
@injectable()
export class AbpAccountService {
  public constructor(@inject(ABP_HTTP) private readonly http: AbpHttp) {}

  public register(input: AbpRegisterDto): Promise<AbpIdentityUserDto> {
    return this.http.post<AbpIdentityUserDto>('/api/account/register', input, {
      apiName: ABP_ACCOUNT_REMOTE_SERVICE_NAME,
    })
  }

  public sendPasswordResetCode(input: AbpSendPasswordResetCodeDto): Promise<void> {
    return this.http.post<void>('/api/account/send-password-reset-code', input, {
      apiName: ABP_ACCOUNT_REMOTE_SERVICE_NAME,
    })
  }

  public verifyPasswordResetToken(input: AbpVerifyPasswordResetTokenInput): Promise<boolean> {
    return this.http.post<boolean>('/api/account/verify-password-reset-token', input, {
      apiName: ABP_ACCOUNT_REMOTE_SERVICE_NAME,
    })
  }

  public resetPassword(input: AbpResetPasswordDto): Promise<void> {
    return this.http.post<void>('/api/account/reset-password', input, {
      apiName: ABP_ACCOUNT_REMOTE_SERVICE_NAME,
    })
  }

  public wechatRegister(input: AbpWeChatRegisterDto): Promise<void> {
    return this.http.post<void>('/api/account/wechat/register', input, {
      apiName: ABP_ACCOUNT_REMOTE_SERVICE_NAME,
    })
  }

  public phoneRegister(input: AbpPhoneRegisterDto): Promise<void> {
    return this.http.post<void>('/api/account/phone/register', input, {
      apiName: ABP_ACCOUNT_REMOTE_SERVICE_NAME,
    })
  }

  public phoneResetPassword(input: AbpPhoneResetPasswordDto): Promise<void> {
    return this.http.put<void>('/api/account/phone/reset-password', input, {
      apiName: ABP_ACCOUNT_REMOTE_SERVICE_NAME,
    })
  }

  public sendPhoneSigninCode(input: AbpSendPhoneSigninCodeDto): Promise<void> {
    return this.http.post<void>('/api/account/phone/send-signin-code', input, {
      apiName: ABP_ACCOUNT_REMOTE_SERVICE_NAME,
    })
  }

  public sendEmailRegisterCode(input: AbpSendEmailRegisterCodeDto): Promise<void> {
    return this.http.post<void>('/api/account/email/send-register-code', input, {
      apiName: ABP_ACCOUNT_REMOTE_SERVICE_NAME,
    })
  }

  public verifyEmailRegisterCode(input: AbpVerifyEmailRegisterCodeInput): Promise<boolean> {
    return this.http.post<boolean>('/api/account/email/verify-register-code', input, {
      apiName: ABP_ACCOUNT_REMOTE_SERVICE_NAME,
    })
  }

  public sendEmailSigninCode(input: AbpSendEmailSigninCodeDto): Promise<void> {
    return this.http.post<void>('/api/account/email/send-signin-code', input, {
      apiName: ABP_ACCOUNT_REMOTE_SERVICE_NAME,
    })
  }

  public sendEmailConfirmLink(input: AbpSendUserEmailConfirmCodeDto): Promise<void> {
    return this.http.post<void>('/api/account/email/send-confirm-link', input, {
      apiName: ABP_ACCOUNT_REMOTE_SERVICE_NAME,
    })
  }

  public confirmEmail(input: AbpConfirmUserEmailInput): Promise<void> {
    return this.http.post<void>('/api/account/email/confirm', input, {
      apiName: ABP_ACCOUNT_REMOTE_SERVICE_NAME,
    })
  }

  public sendPhoneRegisterCode(input: AbpSendPhoneRegisterCodeDto): Promise<void> {
    return this.http.post<void>('/api/account/phone/send-register-code', input, {
      apiName: ABP_ACCOUNT_REMOTE_SERVICE_NAME,
    })
  }

  public sendPhonePasswordResetCode(input: AbpSendPhoneResetPasswordCodeDto): Promise<void> {
    return this.http.post<void>('/api/account/phone/send-password-reset-code', input, {
      apiName: ABP_ACCOUNT_REMOTE_SERVICE_NAME,
    })
  }

  public getTwoFactorProviders(
    input: AbpGetTwoFactorProvidersInput,
  ): Promise<AbpListResultDto<AbpNameValue>> {
    return this.http.get<AbpListResultDto<AbpNameValue>>('/api/account/two-factor-providers', {
      apiName: ABP_ACCOUNT_REMOTE_SERVICE_NAME,
      params: { userId: input.userId },
    })
  }

  /** 刷新当前登录用户的动态 claims（ABP DynamicClaimsController）。 */
  public refreshDynamicClaims(): Promise<void> {
    return this.http.post<void>('/api/account/dynamic-claims/refresh', undefined, {
      apiName: ABP_ACCOUNT_REMOTE_SERVICE_NAME,
    })
  }
}
