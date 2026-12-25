import { ABP_HTTP } from '@abp/core'
import type { AbpHttp } from '@abp/core'
import { inject, injectable } from 'tsyringe'
import { ABP_ACCOUNT_REMOTE_SERVICE_NAME } from '../constants'
import type {
  AbpLinkUserDto,
  AbpLinkUserInput,
  AbpListResultDto,
  AbpUnLinkUserInput,
  AbpVerifyLinkTokenInput,
  AbpVerifyLinkUserDto,
  AbpVerifyLinkUserInput,
} from '../models'

/** 账户关联、登录链接与 token 校验的 HTTP 代理。 */
@injectable()
export class AbpIdentityLinkUserService {
  public constructor(@inject(ABP_HTTP) private readonly http: AbpHttp) {}

  public generateLinkLoginToken(): Promise<string> {
    return this.http.post<string>('/api/account/link-users/generate-link-login-token', undefined, {
      apiName: ABP_ACCOUNT_REMOTE_SERVICE_NAME,
    })
  }

  public generateLinkToken(): Promise<string> {
    return this.http.post<string>('/api/account/link-users/generate-link-token', undefined, {
      apiName: ABP_ACCOUNT_REMOTE_SERVICE_NAME,
    })
  }

  public getList(): Promise<AbpListResultDto<AbpLinkUserDto>> {
    return this.http.get<AbpListResultDto<AbpLinkUserDto>>('/api/account/link-users', {
      apiName: ABP_ACCOUNT_REMOTE_SERVICE_NAME,
    })
  }

  public link(input: AbpLinkUserInput): Promise<void> {
    return this.http.post<void>('/api/account/link-users/link', input, {
      apiName: ABP_ACCOUNT_REMOTE_SERVICE_NAME,
    })
  }

  public unlink(input: AbpUnLinkUserInput): Promise<void> {
    return this.http.post<void>('/api/account/link-users/unlink', input, {
      apiName: ABP_ACCOUNT_REMOTE_SERVICE_NAME,
    })
  }

  public verifyLinkUser(input: AbpVerifyLinkUserInput): Promise<AbpVerifyLinkUserDto> {
    return this.http.post<AbpVerifyLinkUserDto>('/api/account/link-users/verify-link-user', input, {
      apiName: ABP_ACCOUNT_REMOTE_SERVICE_NAME,
    })
  }

  public verifyLinkLoginToken(input: AbpVerifyLinkTokenInput): Promise<boolean> {
    return this.http.post<boolean>('/api/account/link-users/verify-link-login-token', input, {
      apiName: ABP_ACCOUNT_REMOTE_SERVICE_NAME,
    })
  }

  public verifyLinkToken(input: AbpVerifyLinkTokenInput): Promise<boolean> {
    return this.http.post<boolean>('/api/account/link-users/verify-link-token', input, {
      apiName: ABP_ACCOUNT_REMOTE_SERVICE_NAME,
    })
  }
}
