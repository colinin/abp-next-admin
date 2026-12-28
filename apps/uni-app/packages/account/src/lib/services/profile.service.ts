import { ABP_HTTP } from '@abp/core'
import type { AbpHttp } from '@abp/core'
import { inject, injectable } from 'tsyringe'
import { ABP_ACCOUNT_REMOTE_SERVICE_NAME } from '../constants'
import type {
  AbpAuthenticatorDto,
  AbpAuthenticatorRecoveryCodeCountDto,
  AbpAuthenticatorRecoveryCodeDto,
  AbpChangeEmailInput,
  AbpChangePasswordInput,
  AbpChangePhoneNumberInput,
  AbpConfirmEmailInput,
  AbpGetMySessionsInput,
  AbpIdentitySessionDto,
  AbpPagedResultDto,
  AbpProfileDto,
  AbpRemoteDownloadedFile,
  AbpSendChangeEmailCodeInput,
  AbpSendChangePhoneNumberCodeInput,
  AbpSendEmailConfirmCodeDto,
  AbpTwoFactorEnabledDto,
  AbpUpdateProfileDto,
  AbpVerifyAuthenticatorCodeInput,
} from '../models'

/**
 * 当前用户资料与安全设置 HTTP 代理。
 * 合并 Volo.Abp.Account.ProfileController 与 LINGYUN.Abp.Account.MyProfileController。
 */
@injectable()
export class AbpProfileService {
  public constructor(@inject(ABP_HTTP) private readonly http: AbpHttp) {}

  public get(): Promise<AbpProfileDto> {
    return this.http.get<AbpProfileDto>('/api/account/my-profile', {
      apiName: ABP_ACCOUNT_REMOTE_SERVICE_NAME,
    })
  }

  public update(input: AbpUpdateProfileDto): Promise<AbpProfileDto> {
    return this.http.put<AbpProfileDto>('/api/account/my-profile', input, {
      apiName: ABP_ACCOUNT_REMOTE_SERVICE_NAME,
    })
  }

  public changePassword(input: AbpChangePasswordInput): Promise<void> {
    return this.http.post<void>('/api/account/my-profile/change-password', input, {
      apiName: ABP_ACCOUNT_REMOTE_SERVICE_NAME,
    })
  }

  public getSessions(
    input: AbpGetMySessionsInput = {},
  ): Promise<AbpPagedResultDto<AbpIdentitySessionDto>> {
    return this.http.get<AbpPagedResultDto<AbpIdentitySessionDto>>(
      '/api/account/my-profile/sessions',
      {
        apiName: ABP_ACCOUNT_REMOTE_SERVICE_NAME,
        params: {
          device: input.device,
          clientId: input.clientId,
          sorting: input.sorting,
          skipCount: input.skipCount,
          maxResultCount: input.maxResultCount,
        },
      },
    )
  }

  public revokeSession(sessionId: string): Promise<void> {
    return this.http.delete<void>(
      `/api/account/my-profile/sessions/${encodeURIComponent(sessionId)}/revoke`,
      { apiName: ABP_ACCOUNT_REMOTE_SERVICE_NAME },
    )
  }

  public getTwoFactorEnabled(): Promise<AbpTwoFactorEnabledDto> {
    return this.http.get<AbpTwoFactorEnabledDto>('/api/account/my-profile/two-factor', {
      apiName: ABP_ACCOUNT_REMOTE_SERVICE_NAME,
    })
  }

  public changeTwoFactorEnabled(input: AbpTwoFactorEnabledDto): Promise<void> {
    return this.http.put<void>('/api/account/my-profile/change-two-factor', input, {
      apiName: ABP_ACCOUNT_REMOTE_SERVICE_NAME,
    })
  }

  public sendChangePhoneNumberCode(input: AbpSendChangePhoneNumberCodeInput): Promise<void> {
    return this.http.post<void>('/api/account/my-profile/send-phone-number-change-code', input, {
      apiName: ABP_ACCOUNT_REMOTE_SERVICE_NAME,
    })
  }

  public changePhoneNumber(input: AbpChangePhoneNumberInput): Promise<void> {
    return this.http.put<void>('/api/account/my-profile/change-phone-number', input, {
      apiName: ABP_ACCOUNT_REMOTE_SERVICE_NAME,
    })
  }

  public sendChangeEmailCode(input: AbpSendChangeEmailCodeInput): Promise<void> {
    return this.http.post<void>('/api/account/my-profile/send-email-change-code', input, {
      apiName: ABP_ACCOUNT_REMOTE_SERVICE_NAME,
    })
  }

  public changeEmail(input: AbpChangeEmailInput): Promise<void> {
    return this.http.put<void>('/api/account/my-profile/change-email', input, {
      apiName: ABP_ACCOUNT_REMOTE_SERVICE_NAME,
    })
  }

  public sendEmailConfirmLink(input: AbpSendEmailConfirmCodeDto): Promise<void> {
    return this.http.post<void>('/api/account/my-profile/send-email-confirm-link', input, {
      apiName: ABP_ACCOUNT_REMOTE_SERVICE_NAME,
    })
  }

  public confirmEmail(input: AbpConfirmEmailInput): Promise<void> {
    return this.http.put<void>('/api/account/my-profile/confirm-email', input, {
      apiName: ABP_ACCOUNT_REMOTE_SERVICE_NAME,
    })
  }

  public getAuthenticator(): Promise<AbpAuthenticatorDto> {
    return this.http.get<AbpAuthenticatorDto>('/api/account/my-profile/authenticator', {
      apiName: ABP_ACCOUNT_REMOTE_SERVICE_NAME,
    })
  }

  public verifyAuthenticatorCode(
    input: AbpVerifyAuthenticatorCodeInput,
  ): Promise<AbpAuthenticatorRecoveryCodeDto> {
    return this.http.post<AbpAuthenticatorRecoveryCodeDto>(
      '/api/account/my-profile/verify-authenticator-code',
      input,
      { apiName: ABP_ACCOUNT_REMOTE_SERVICE_NAME },
    )
  }

  public resetAuthenticator(): Promise<void> {
    return this.http.post<void>('/api/account/my-profile/reset-authenticator', undefined, {
      apiName: ABP_ACCOUNT_REMOTE_SERVICE_NAME,
    })
  }

  public getRecoveryCodeCount(): Promise<AbpAuthenticatorRecoveryCodeCountDto> {
    return this.http.get<AbpAuthenticatorRecoveryCodeCountDto>(
      '/api/account/my-profile/recovery-code-count',
      { apiName: ABP_ACCOUNT_REMOTE_SERVICE_NAME },
    )
  }

  public resetRecoveryCode(): Promise<AbpAuthenticatorRecoveryCodeDto> {
    return this.http.put<AbpAuthenticatorRecoveryCodeDto>(
      '/api/account/my-profile/reset-recovery-code',
      undefined,
      { apiName: ABP_ACCOUNT_REMOTE_SERVICE_NAME },
    )
  }

  /**
   * 以 uni-app upload 适配器上传文件；filePath 可来自 chooseImage 等跨端 API。
   * 默认表单字段名与后端 ChangePictureInput.File 匹配（ASP.NET 绑定不区分大小写）。
   */
  public changePicture(filePath: string, fieldName = 'file'): Promise<void> {
    return this.http.post<void>(
      '/api/account/my-profile/picture',
      { name: fieldName, filePath },
      { apiName: ABP_ACCOUNT_REMOTE_SERVICE_NAME, requestType: 'upload' },
    )
  }

  /** 下载头像二进制到本地临时文件；不创建任何 DOM / Blob URL。 */
  public getPicture(): Promise<AbpRemoteDownloadedFile> {
    return this.http.get<AbpRemoteDownloadedFile>('/api/account/my-profile/picture', {
      apiName: ABP_ACCOUNT_REMOTE_SERVICE_NAME,
      requestType: 'download',
    })
  }
}
