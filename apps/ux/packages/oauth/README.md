# @abp/oauth

`@abp/oauth` 是 ABP 的独立 OAuth / OIDC pack，依赖 `@abp/core` 的模块系统、`ABP_STORAGE` 与 HTTP 拦截器，内部集成 [oidc-client-ts](https://github.com/authts/oidc-client-ts) 3.5.0。

OAuth 的配置、服务、Token 与 HTTP 拦截器都在本包内；`@abp/core` 不依赖 `oidc-client-ts`。

## 能力

- `provideAbpOAuth()`：声明独立的 `@abp/oauth` 模块，注册 `UserManager`、`AbpOAuthService` 与可选的 Bearer 拦截器；
- `AbpOAuthStorage`：实现 oidc-client-ts 的 `StateStore`，**所有读写都经过 `AbpStorage`**；
- `ABP_OAUTH_USER_STORE` / `ABP_OAUTH_STATE_STORE`：分别是保存 User 与授权交互状态（state / nonce / PKCE 等）的 oidc 存储；
- `AbpOAuthService`：对 `UserManager` 的 ABP 风格封装，提供登录、回调、刷新、登出、access token 与 Vue 响应式会话快照；
- `AbpOAuthHttpInterceptor`：为 `ABP_HTTP` 请求自动附加 `Authorization: Bearer <token>`；
- `AbpOAuthConfig` 映射工具：把 `AbpEnvironment.oAuthConfig` 的 ABP 字段映射为 oidc-client-ts 设置。

## 快速开始

### 1. 环境变量

`@abp/core` 的 `readEnvironment()` 会读取以下可选项：

| 环境变量                              | `environment.oAuthConfig` 字段 | oidc-client-ts 字段           |
| ------------------------------------- | ------------------------------ | ----------------------------- |
| `VITE_OAUTH_ISSUER`                   | `issuer`                       | `authority`（自动补末尾 `/`） |
| `VITE_OAUTH_CLIENT_ID`                | `clientId`                     | `client_id`                   |
| `VITE_OAUTH_REDIRECT_URI`             | `redirectUri`                  | `redirect_uri`                |
| `VITE_OAUTH_POST_LOGOUT_REDIRECT_URI` | `postLogoutRedirectUri`        | `post_logout_redirect_uri`    |
| `VITE_OAUTH_SCOPE`                    | `scope`                        | `scope`                       |
| `VITE_OAUTH_RESPONSE_TYPE`            | `responseType`                 | `response_type`               |

宿主 `src/kernel.ts` 已组合 `provideAbpCore(...)` 与 `provideAbpOAuth()`。仓库 `.env` 默认指向本地 `http://localhost:30000` 后端与公共客户端 `vue-oauth-client`，回调为 `http://localhost:5173/`；接入其他 IdP 时替换对应变量。缺少必填项时会抛出 `[abp.oauth] Missing required OIDC settings`。

也可以绕过环境变量，直接传入 `settings`（会覆盖环境映射值）：

```ts
import { createAbpApp, provideAbpCore, readEnvironment } from '@abp/core'
import { provideAbpOAuth } from '@abp/oauth'

const environment = readEnvironment()

createAbpApp(
  provideAbpCore({ environment }),
  provideAbpOAuth({
    settings: {
      authority: 'https://idp.example.com',
      client_id: 'ABP_App',
      redirect_uri: 'https://app.example.com/oauth/callback',
      post_logout_redirect_uri: 'https://app.example.com/',
      scope: 'openid profile offline_access',
      response_type: 'code',
    },
  }),
)
```

`provideAbpOAuth()` 必须与 `provideAbpCore(...)` 一起传给 `createAbpApp()`，因为本包依赖 core 提供的 `ABP_STORAGE`、`ABP_ENVIRONMENT`、`ABP_HTTP_INTERCEPTORS` 等 Token。缺少 `authority`、`client_id` 或 `redirect_uri` 时会抛出 `[abp.oauth] Missing required OIDC settings: ...`。

`userStore` 与 `stateStore` 不属于可配置的 `settings`：它们始终由本包用 `AbpStorage` 创建，调用方无法绕过。

### 2. 使用 OAuth 服务

```ts
import { container } from '@abp/core'
import { ABP_OAUTH } from '@abp/oauth'

const oauth = container.resolve(ABP_OAUTH)

// 应用启动时：从 AbpStorage 恢复当前用户，并开启 token 过期事件。
await oauth.initialize()

if (oauth.isAuthenticated) {
  console.log(oauth.user, oauth.getAccessToken(), oauth.getAccessTokenExpiration())
}

// 跳转到 OIDC 授权端点（redirect_uri 指向的应用页面需要处理回调）。
await oauth.login()

// 在 redirect_uri 对应的回调页面中：
await oauth.initialize()
const user = await oauth.handleLoginCallback()

// 使用 refresh token / 静默刷新更新 token。
await oauth.refreshToken()

// 跳转到结束会话端点；在 post_logout_redirect_uri 回调中：
await oauth.logout()
const response = await oauth.handleLogoutCallback()
```

`initialize()` 是幂等的：有当前用户时直接返回该用户，并发调用共享同一个加载 Promise；没有用户时才从 `ABP_STORAGE` 恢复。

### 3. 响应式状态

`AbpOAuthService` 提供 Vue 3 的 `ComputedRef`：

| 属性               | 类型                          | 说明                        |
| ------------------ | ----------------------------- | --------------------------- |
| `state$`           | `ComputedRef<AbpOAuthState>`  | 完整会话快照                |
| `user$`            | `ComputedRef<User \| null>`   | 当前 oidc-client-ts User    |
| `isAuthenticated$` | `ComputedRef<boolean>`        | 是否有未过期的 access token |
| `accessToken$`     | `ComputedRef<string \| null>` | 当前 access token           |
| `expiresAt$`       | `ComputedRef<number \| null>` | 过期时间（Unix epoch 毫秒） |

同步读取与监听：

```ts
oauth.user
oauth.isAuthenticated
oauth.accessToken
oauth.expiresAt
oauth.getState()
oauth.getState$()
oauth.onChange((next, previous) => {
  /* ... */
})
```

`onChange` 在 `UserManager` 的 `userLoaded`、`userUnloaded`、`accessTokenExpired`、`userSignedOut` 事件及服务自身的读取、刷新、存储用户操作后触发。

## Storage：基于 AbpStorage 的 oidc-client-ts StateStore

`AbpOAuthStorage` 直接实现 oidc-client-ts 的 `StateStore` 接口（`get` / `set` / `remove` / `getAllKeys`），内部只调用 `AbpStorage`。它使用 `@abp/core` 重导出的 `@injectable()` 与构造参数 `@inject` 获取依赖，不从外部传 storage / prefix 实例：

```ts
@injectable()
export class AbpOAuthStorage implements StateStore {
  constructor(
    @inject(ABP_STORAGE) protected readonly storage: AbpStorage,
    @inject(ABP_OAUTH_OPTIONS) protected readonly options: AbpOAuthOptions,
  ) {}

  async get(key: string): Promise<string | null>
  async set(key: string, value: string): Promise<void>
  async remove(key: string): Promise<string | null>
  async getAllKeys(): Promise<string[]>
}
```

`AbpOAuthUserStorage` 与 `AbpOAuthStateStorage` 继承 `AbpOAuthStorage`，分别从注入的 `AbpOAuthOptions` 读取 `userStorePrefix` / `stateStorePrefix`。`provideAbpOAuth()` 用 `defineAbpModule()` 的 `useClass` provider 注册它们，再把解析出的两个实例交给 `UserManager`：

| UserManager 设置 | Token                   | 默认 AbpStorage key 前缀 | 保存内容                                                    |
| ---------------- | ----------------------- | ------------------------ | ----------------------------------------------------------- |
| `userStore`      | `ABP_OAUTH_USER_STORE`  | `abp.oauth.user.`        | User 序列化字符串（access / refresh / id token、claims 等） |
| `stateStore`     | `ABP_OAUTH_STATE_STORE` | `abp.oauth.state.`       | 授权请求的 state、nonce、PKCE verifier 等                   |

例如 `UserManager._userStoreKey` 为 `user:<authority>:<client_id>` 时，在 `UniStorageService` 中实际写入的 key 是：

```text
abp.oauth.user.user:https://idp.example.com/:ABP_App
```

- oidc-client-ts 默认的 `WebStorageStateStore`（浏览器 `localStorage` / `sessionStorage`）不会被使用；
- 默认 `AbpStorage` 是 `UniStorageService`，跨 H5 / App / 微信小程序统一走 uni 同步存储；
- 需要加密或更安全的持久化时，只需在 `provideAbpCore(...)` 之后通过自己的模块重新提供 `ABP_STORAGE`，两个 OAuth store 会自动解析并使用新的实现；
- 自定义前缀可通过 `userStorePrefix` / `stateStorePrefix` 设置。

## 配置项与 API

### `provideAbpOAuth(options?)`

| 选项                | 类型                        | 默认值             | 说明                                                                                         |
| ------------------- | --------------------------- | ------------------ | -------------------------------------------------------------------------------------------- |
| `settings`          | `Partial<AbpOAuthSettings>` | `{}`               | 覆盖或补全环境映射后的 oidc-client-ts `UserManagerSettings`；不含 `userStore` / `stateStore` |
| `userStorePrefix`   | `string`                    | `abp.oauth.user.`  | User 存储前缀                                                                                |
| `stateStorePrefix`  | `string`                    | `abp.oauth.state.` | 交互 state 存储前缀                                                                          |
| `attachAccessToken` | `boolean`                   | `true`             | 是否注册 Bearer HTTP 拦截器                                                                  |

`settings` 会用 `resolveAbpOAuthSettings(environment, settings)` 与 `environment.oAuthConfig` 合并；支持环境中的 camelCase 字段（`issuer`、`clientId`、`redirectUri`、`postLogoutRedirectUri`、`scope`、`responseType`）和 oidc-client-ts 的 snake_case 字段。`authority` 统一补全末尾斜杠。`oidc-client-ts` 的其他设置（如 `automaticSilentRenew`、`loadUserInfo`、`extraQueryParams`、`metadata`、`signingKeys` 等）都可原样放在 `settings` 中。

### 模块 Token

| Token                    | 类型 / 实例       | 说明                                                    |
| ------------------------ | ----------------- | ------------------------------------------------------- |
| `ABP_OAUTH`              | `AbpOAuthService` | ABP 风格 OAuth 门面                                     |
| `ABP_OAUTH_OPTIONS`      | `AbpOAuthOptions` | 传给 `provideAbpOAuth()` 的选项                         |
| `ABP_OAUTH_USER_MANAGER` | `UserManager`     | 原始 oidc-client-ts 实例；也可直接注入 `UserManager` 类 |
| `ABP_OAUTH_USER_STORE`   | `AbpOAuthStorage` | User `StateStore`                                       |
| `ABP_OAUTH_STATE_STORE`  | `AbpOAuthStorage` | 交互 state `StateStore`                                 |

### `AbpOAuthService`

| 方法 / 属性                                 | 说明                                                         |
| ------------------------------------------- | ------------------------------------------------------------ |
| `userManager`                               | 公开的原始 `UserManager`，可直接使用其全部高级 API / events  |
| `initialize()`                              | 恢复存储中的用户，开启 `UserManager` 的 token 过期事件；幂等 |
| `getUser()`                                 | 从 `UserManager` 重读当前用户并同步状态                      |
| `storeUser(user)` / `removeUser()`          | 写入 / 移除 UserManager 当前用户并同步状态                   |
| `login(args?)`                              | 调用 `UserManager.signinRedirect(args)`                      |
| `handleLoginCallback(url?)`                 | 调用 `signinCallback(url)`，返回 User 并同步状态             |
| `logout(args?)`                             | 调用 `UserManager.signoutRedirect(args)`                     |
| `handleLogoutCallback(url?)`                | 调用 `signoutCallback(url)` 并清空状态                       |
| `refreshToken(args?)`                       | 调用 `signinSilent(args)`，更新状态并返回刷新后的 User       |
| `getAccessToken()` / `getRefreshToken()`    | 读取当前 token（可能为 `null`，不保证未过期）                |
| `getAccessTokenExpiration()`                | 返回过期时间（Unix epoch 毫秒）或 `null`                     |
| `getState()` / `getState$()` / `onChange()` | 读取或订阅会话快照                                           |

`login` / `logout` 的参数类型 `SigninRedirectArgs`、`SignoutRedirectArgs` 和 `handleLoginCallback` 的返回值类型 `User`、`SignoutResponse` 都直接从本包重导出，也可从 `oidc-client-ts` 导入。

### HTTP Bearer 拦截器

`AbpOAuthHttpInterceptor` 注册在 core 默认的 `AbpResultInterceptor`、`AbpRemoteErrorInterceptor` 之后（当 `attachAccessToken !== false`）：

- 请求前 `await oauth.initialize()`，从 `ABP_STORAGE` 恢复的会话中读取 token；
- 仅在 `isAuthenticated` 为 `true` 且有 token 时写入 `Authorization: Bearer <token>`；
- 已有任意大小写的 `Authorization` 头时保持调用方设置；
- 不修改传入的请求对象，返回新的 `headers`；
- 不自动处理 401、不做隐式登录跳转；需要时由业务订阅 `ABP_HTTP_ERROR_REPORTER` 或直接使用 `oauth.login()`。

设置 `attachAccessToken: false` 可关闭默认拦截器，手动组合自己的请求钩子。

## 平台与安全边界

- **Storage 适配器**只依赖异步 `StateStore` 接口和同步 `AbpStorage`，不依赖 `window`，可用于 H5 / App / 小程序构建；
- **OIDC 跳转 / popup / 静默 iframe** 沿用 oidc-client-ts 的浏览器导航实现，当前接入默认面向 H5 / WebView：需要 `window.location`、`window.open`、iframe、fetch 与 Web Crypto。App 原生 / 微信小程序若要走授权码 + PKCE，需要额外提供自定义 navigator / 平台桥接（本包未实现）；
- 默认 `AbpStorage`（uni 同步存储）不是加密存储；access / refresh / id token 会以字符串落盘。生产环境请使用安全存储实现覆盖 `ABP_STORAGE`，并评估设备共享与多用户风险；
- 公共客户端请使用授权码 + PKCE，不要把 `client_secret` 打包到 H5 / App / 小程序；`settings` 只应在受控环境中包含机密；
- `initialize()` 不会自动发起登录，`login()` 不处理回调，业务需在 `redirect_uri` 对应页面调用 `handleLoginCallback()`。

## 测试

本包测试覆盖：

- `AbpOAuthStorage` 的 `@inject` 依赖注入、两个子类的前缀隔离、字符串读写、枚举、删除和 `getAllKeys`（`abp-oauth-storage.service.spec.ts`）；
- `AbpEnvironment.oAuthConfig` 的 camelCase / snake_case 映射、覆盖优先级、authority 规范化与缺项报错（`oauth-settings.spec.ts`）；
- `AbpOAuthService` 的恢复、事件响应、onChange、登录回调、刷新与登出清理（`oauth.service.spec.ts`）；
- Bearer 拦截器的附加、已有头保留、无用户与过期 token 场景（`oauth-http.interceptor.spec.ts`）；
- `provideAbpOAuth()` 的独立模块注册、core `AbpStorage` 落盘、拦截器顺序、默认值 / 覆盖值与惰性配置校验（`provide-abp-oauth.spec.ts`）。

在工作区根目录执行：

```powershell
pnpm build:packages
pnpm test
pnpm typecheck
```

### 真实 oidc-mock-server 集成测试

`packages/oauth/integration/oauth.integration.spec.ts` 对着真实运行的 oidc-mock-server 走完整授权码 + PKCE 流程，不包含在默认 `pnpm test` / `pnpm check` 中。先启动服务，再执行：

```powershell
pnpm test:oauth:integration
```

默认连接 `http://localhost:4011`，使用 mock 中的 `User1` / `pwd` 提交登录表单。mock 客户端需要包含以下公共 PKCE 客户端（配置已写入本地 oidc-mock-server 的 `clients-config.json`）：

| 配置项                                | 值                                                                                              |
| ------------------------------------- | ----------------------------------------------------------------------------------------------- |
| `ClientId`                            | `abp-oauth-integration-client`                                                                  |
| `AllowedGrantTypes`                   | `["authorization_code"]`                                                                        |
| `RequireClientSecret` / `RequirePkce` | `false` / `true`                                                                                |
| `RedirectUris`                        | `http://localhost:5173/auth/oidc`、`http://127.0.0.1:5173/auth/oidc`                            |
| `PostLogoutRedirectUris`              | `http://localhost:5173/`、`http://127.0.0.1:5173/`                                              |
| `AllowedScopes`                       | `openid`、`profile`、`email`，并开启 `AllowOfflineAccess` 以签发 refresh token                  |
| `AllowedCorsOrigins`                  | `http://localhost:5173`、`http://127.0.0.1:5173`                                                |
| 其他                                  | `AlwaysIncludeUserClaimsInIdToken: true`、`IdentityTokenLifetime` / `AccessTokenLifetime`: 3600 |

可用 `ABP_OIDC_ISSUER`、`ABP_OIDC_CLIENT_ID`、`ABP_OIDC_REDIRECT_URI`、`ABP_OIDC_POST_LOGOUT_REDIRECT_URI`、`ABP_OIDC_SCOPE`、`ABP_OIDC_USERNAME`、`ABP_OIDC_PASSWORD` 覆盖默认值。

集成测试使用 Node 的 `fetch` 驱动 mock IdP 的标准登录表单（`INavigator` test double 只捕获授权 URL，不真正跳转浏览器），实际验证：

- OIDC discovery、授权 URL 的 `client_id` / `scope` / `code_challenge(S256)` 参数；
- `state` 与 PKCE verifier 是否通过 `AbpOAuthStorage` 写入 `AbpStorage`，回调后 state 是否被消费；
- 授权码换 token、ID token 校验、userinfo 请求、用户 claims（`sub=1`、`Sam Tailor`）与 refresh token；
- `AbpOAuthService` 响应式会话、User 持久化、重新创建 `UserManager` 后从同一 `AbpStorage` 恢复；
- `refreshToken()` 向 mock token endpoint 换新 access token 并更新持久化的 User；
- 登录后的 access token 可以访问 mock `/connect/userinfo`，Bearer 拦截器也带上该 token。
