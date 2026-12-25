import { ABP_HTTP } from '@abp/core'
import type { AbpHttp } from '@abp/core'
import { inject, injectable } from 'tsyringe'
import { ABP_ACCOUNT_REMOTE_SERVICE_NAME } from '../constants'
import type {
  AbpCreateIdentityUserPasskeyDto,
  AbpIdentityUserPasskeyDto,
  AbpListResultDto,
  AbpPasskeyCreationOptionsDto,
  AbpPasskeyRegistrationInput,
  AbpUpdateIdentityUserPasskeyDto,
} from '../models'

const PASSKEY_BASE_URL = '/api/account/my-passkeys'

/**
 * 已登录用户的 passkey 管理 HTTP 代理。
 * 只传递 JSON 选项/凭据，不调用 navigator.credentials、DOM 或 WebAuthn 浏览器 API。
 */
@injectable()
export class AbpIdentityUserPasskeyService {
  public constructor(@inject(ABP_HTTP) private readonly http: AbpHttp) {}

  public getList(): Promise<AbpListResultDto<AbpIdentityUserPasskeyDto>> {
    return this.http.get<AbpListResultDto<AbpIdentityUserPasskeyDto>>(PASSKEY_BASE_URL, {
      apiName: ABP_ACCOUNT_REMOTE_SERVICE_NAME,
    })
  }

  public get(credentialId: string): Promise<AbpIdentityUserPasskeyDto> {
    return this.http.get<AbpIdentityUserPasskeyDto>(
      `${PASSKEY_BASE_URL}/${encodeURIComponent(credentialId)}`,
      { apiName: ABP_ACCOUNT_REMOTE_SERVICE_NAME },
    )
  }

  public create(input: AbpCreateIdentityUserPasskeyDto): Promise<AbpIdentityUserPasskeyDto> {
    return this.http.post<AbpIdentityUserPasskeyDto>(PASSKEY_BASE_URL, input, {
      apiName: ABP_ACCOUNT_REMOTE_SERVICE_NAME,
    })
  }

  public update(
    credentialId: string,
    input: AbpUpdateIdentityUserPasskeyDto,
  ): Promise<AbpIdentityUserPasskeyDto> {
    return this.http.put<AbpIdentityUserPasskeyDto>(
      `${PASSKEY_BASE_URL}/${encodeURIComponent(credentialId)}`,
      input,
      { apiName: ABP_ACCOUNT_REMOTE_SERVICE_NAME },
    )
  }

  public delete(credentialId: string): Promise<void> {
    return this.http.delete<void>(`${PASSKEY_BASE_URL}/${encodeURIComponent(credentialId)}`, {
      apiName: ABP_ACCOUNT_REMOTE_SERVICE_NAME,
    })
  }

  public getCreationOptions(): Promise<AbpPasskeyCreationOptionsDto> {
    return this.http.post<AbpPasskeyCreationOptionsDto>(
      `${PASSKEY_BASE_URL}/creation-options`,
      undefined,
      { apiName: ABP_ACCOUNT_REMOTE_SERVICE_NAME },
    )
  }

  public register(input: AbpPasskeyRegistrationInput): Promise<void> {
    return this.http.post<void>(`${PASSKEY_BASE_URL}/register`, input, {
      apiName: ABP_ACCOUNT_REMOTE_SERVICE_NAME,
    })
  }
}
