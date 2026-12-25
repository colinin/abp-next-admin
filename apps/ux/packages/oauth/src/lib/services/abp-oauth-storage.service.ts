import { ABP_STORAGE, type AbpStorage } from '@abp/core'
import type { StateStore } from 'oidc-client-ts'
import { inject, injectable } from 'tsyringe'
import type { AbpOAuthOptions } from '../models/oauth.models'
import { ABP_OAUTH_OPTIONS } from '../tokens/oauth.token'

export const DEFAULT_ABP_OAUTH_STORAGE_PREFIX = 'abp.oauth.'
export const DEFAULT_ABP_OAUTH_USER_STORE_PREFIX = 'abp.oauth.user.'
export const DEFAULT_ABP_OAUTH_STATE_STORE_PREFIX = 'abp.oauth.state.'

/**
 * oidc-client-ts StateStore 的 AbpStorage 适配器。
 * 所有 OIDC 持久化（User、PKCE state、nonce、token 等）都经过 ABP_STORAGE，
 * 不再直接使用浏览器 localStorage / sessionStorage。
 */
@injectable()
export class AbpOAuthStorage implements StateStore {
  public constructor(
    @inject(ABP_STORAGE) protected readonly storage: AbpStorage,
    @inject(ABP_OAUTH_OPTIONS) protected readonly options: AbpOAuthOptions,
  ) {}

  public get prefix(): string {
    return DEFAULT_ABP_OAUTH_STORAGE_PREFIX
  }

  public async set(key: string, value: string): Promise<void> {
    this.storage.write(this.toStorageKey(key), value)
  }

  public async get(key: string): Promise<string | null> {
    const value = this.storage.read<unknown>(this.toStorageKey(key))
    return typeof value === 'string' ? value : null
  }

  public async remove(key: string): Promise<string | null> {
    const storageKey = this.toStorageKey(key)
    const current = await this.get(key)
    this.storage.remove(storageKey)
    return current
  }

  public async getAllKeys(): Promise<string[]> {
    return this.storage
      .keys()
      .filter((key) => key.startsWith(this.prefix))
      .map((key) => key.slice(this.prefix.length))
  }

  private toStorageKey(key: string): string {
    return `${this.prefix}${key}`
  }
}

/** UserManager.userStore：默认使用 "abp.oauth.user." 前缀。 */
@injectable()
export class AbpOAuthUserStorage extends AbpOAuthStorage {
  public constructor(
    @inject(ABP_STORAGE) storage: AbpStorage,
    @inject(ABP_OAUTH_OPTIONS) options: AbpOAuthOptions,
  ) {
    super(storage, options)
  }

  public override get prefix(): string {
    return this.options.userStorePrefix ?? DEFAULT_ABP_OAUTH_USER_STORE_PREFIX
  }
}

/** UserManager.stateStore：默认使用 "abp.oauth.state." 前缀。 */
@injectable()
export class AbpOAuthStateStorage extends AbpOAuthStorage {
  public constructor(
    @inject(ABP_STORAGE) storage: AbpStorage,
    @inject(ABP_OAUTH_OPTIONS) options: AbpOAuthOptions,
  ) {
    super(storage, options)
  }

  public override get prefix(): string {
    return this.options.stateStorePrefix ?? DEFAULT_ABP_OAUTH_STATE_STORE_PREFIX
  }
}
