import { ReactiveStore, inject, injectable } from '@abp/core'
import type {
  SigninRedirectArgs,
  SigninSilentArgs,
  SignoutRedirectArgs,
  SignoutResponse,
  User,
  UserManager,
} from 'oidc-client-ts'
import type { ComputedRef } from 'vue'
import type { AbpOAuthState } from '../models/oauth.models'
import { ABP_OAUTH_USER_MANAGER } from '../tokens/oauth.token'

const EMPTY_OAUTH_STATE: AbpOAuthState = {
  user: null,
  isAuthenticated: false,
  accessToken: null,
  expiresAt: null,
}

function createOAuthState(user: User | null): AbpOAuthState {
  const accessToken = user?.access_token ?? null
  return {
    user,
    isAuthenticated: Boolean(accessToken) && user?.expired !== true,
    accessToken,
    expiresAt: typeof user?.expires_at === 'number' ? user.expires_at * 1000 : null,
  }
}

function sameOAuthState(left: AbpOAuthState, right: AbpOAuthState): boolean {
  return (
    left.user === right.user &&
    left.isAuthenticated === right.isAuthenticated &&
    left.accessToken === right.accessToken &&
    left.expiresAt === right.expiresAt
  )
}

/**
 * ABP 的 OAuth / OIDC 入口服务，内部委托给 oidc-client-ts UserManager。
 * 用户信息、access token 与过期时间暴露为 Vue 响应式快照，同时保留 ABP 风格的 get* 方法。
 */
@injectable()
export class AbpOAuthService {
  private readonly store = new ReactiveStore<AbpOAuthState>(EMPTY_OAUTH_STATE)
  private initPromise: Promise<User | null> | undefined

  public readonly state$: ComputedRef<AbpOAuthState>
  public readonly user$: ComputedRef<User | null>
  public readonly isAuthenticated$: ComputedRef<boolean>
  public readonly accessToken$: ComputedRef<string | null>
  public readonly expiresAt$: ComputedRef<number | null>

  public constructor(
    @inject(ABP_OAUTH_USER_MANAGER)
    public readonly userManager: UserManager,
  ) {
    this.state$ = this.store.select((state) => state)
    this.user$ = this.store.select((state) => state.user)
    this.isAuthenticated$ = this.store.select((state) => state.isAuthenticated)
    this.accessToken$ = this.store.select((state) => state.accessToken)
    this.expiresAt$ = this.store.select((state) => state.expiresAt)
    this.bindEvents()
  }

  public get user(): User | null {
    return this.store.state.user
  }

  public get isAuthenticated(): boolean {
    return this.store.state.isAuthenticated
  }

  public get accessToken(): string | null {
    return this.store.state.accessToken
  }

  public get expiresAt(): number | null {
    return this.store.state.expiresAt
  }

  public getState(): AbpOAuthState {
    return this.store.state
  }

  public getState$(): ComputedRef<AbpOAuthState> {
    return this.state$
  }

  public onChange(listener: (next: AbpOAuthState, previous: AbpOAuthState) => void): () => void {
    return this.store.onChange(listener)
  }

  /**
   * 从 ABP_STORAGE 恢复当前用户并开启 token 过期事件。
   * 可重复调用；并发调用共享同一个加载 Promise。
   */
  public initialize(): Promise<User | null> {
    if (this.store.state.user) {
      return Promise.resolve(this.store.state.user)
    }
    if (!this.initPromise) {
      this.initPromise = this.getUser().finally(() => {
        this.initPromise = undefined
      })
    }
    return this.initPromise
  }

  /** 读取当前用户并同步响应式状态。 */
  public async getUser(): Promise<User | null> {
    const user = await this.userManager.getUser(true)
    this.syncUser(user)
    return user
  }

  /** 保存或清除 UserManager 当前用户，并同步响应式状态。 */
  public async storeUser(user: User | null): Promise<void> {
    await this.userManager.storeUser(user)
    this.syncUser(user)
  }

  public removeUser(): Promise<void> {
    return this.userManager.removeUser().then(() => {
      this.syncUser(null)
    })
  }

  /** 跳转到 OIDC 授权端点；授权完成后再调用 handleLoginCallback()。 */
  public login(args?: SigninRedirectArgs): Promise<void> {
    return this.userManager.signinRedirect(args)
  }

  /** 使用 OIDC Resource Owner Password Credentials 方式登录并保存用户。 */
  public async loginWithPassword(userName: string, password: string): Promise<User> {
    const user = await this.userManager.signinResourceOwnerCredentials({
      username: userName,
      password,
    })
    this.syncUser(user)
    return user
  }

  /** 处理授权回调 URL，同步用户并返回 User；无匹配请求时返回 undefined。 */
  public async handleLoginCallback(url?: string): Promise<User | undefined> {
    const user = await this.userManager.signinCallback(url)
    if (user) {
      this.syncUser(user)
    }
    return user
  }

  /** 跳转到 OIDC 结束会话端点；返回前不会提前丢失本地存储中的用户。 */
  public logout(args?: SignoutRedirectArgs): Promise<void> {
    return this.userManager.signoutRedirect(args)
  }

  /** 处理登出回调并清空会话状态。 */
  public async handleLogoutCallback(url?: string): Promise<SignoutResponse | undefined> {
    const response = await this.userManager.signoutCallback(url)
    this.syncUser(null)
    return response
  }

  /** 使用 refresh token（或静默 iframe）换取新 token，并更新响应式状态。 */
  public async refreshToken(args?: SigninSilentArgs): Promise<User | null> {
    const user = await this.userManager.signinSilent(args)
    this.syncUser(user)
    return user
  }

  public getAccessToken(): string | null {
    return this.store.state.accessToken
  }

  public getRefreshToken(): string | null {
    return this.store.state.user?.refresh_token ?? null
  }

  /** access token 过期时间（Unix epoch 毫秒），未知时返回 null。 */
  public getAccessTokenExpiration(): number | null {
    return this.store.state.expiresAt
  }

  private bindEvents(): void {
    const events = this.userManager.events
    events.addUserLoaded((user) => {
      this.syncUser(user)
    })
    events.addUserUnloaded(() => {
      this.syncUser(null)
    })
    events.addAccessTokenExpired(() => {
      this.syncUser(this.store.state.user)
    })
    events.addUserSignedOut(() => {
      this.syncUser(null)
    })
  }

  private syncUser(user: User | null): void {
    const next = createOAuthState(user)
    if (sameOAuthState(this.store.state, next)) {
      return
    }
    this.store.set(next)
  }
}
