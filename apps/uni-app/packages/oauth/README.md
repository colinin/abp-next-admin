# @abp/oauth

## 模块作用

`@abp/oauth` 是 ABP 的独立 OAuth / OIDC 子包，基于 `oidc-client-ts` 提供登录、回调、token 刷新、登出、会话状态和 Bearer 请求拦截能力。

## 能力

- `provideAbpOAuth(options?)`：注册独立的 `@abp/oauth` 模块；
- `AbpOAuthService` / `ABP_OAUTH`：封装登录、回调、初始化、刷新、登出、access token 与过期时间；
- `AbpOAuthAuthService` / `ABP_AUTH_SERVICE`：实现 `@abp/account` 的认证契约；`password` 模式使用 OIDC Resource Owner Password Credentials 登录，`code` 模式发起 SSO 跳转；
- OAuth 回调辅助函数：`rememberOAuthCallbackUrl`、`takeOAuthCallbackUrl`、`clearOAuthQueryFromUrl`；
- 响应式状态：`user$`、`isAuthenticated$`、`accessToken$`、`expiresAt$`、`state$` 与 `onChange()`；
- 基于 `AbpStorage` 的 `StateStore` 实现：`AbpOAuthUserStorage`、`AbpOAuthStateStorage`；
- Token：`ABP_OAUTH_OPTIONS`、`ABP_OAUTH_USER_MANAGER`、`ABP_OAUTH_USER_STORE`、`ABP_OAUTH_STATE_STORE`；
- `AbpOAuthHttpInterceptor`：为 `ABP_HTTP` 请求附加 `Authorization: Bearer <token>`；
- 将 `AbpEnvironment.oAuthConfig` 的 ABP 配置映射为 `oidc-client-ts` 设置。

## 使用说明

`readEnvironment()` 读取以下 OAuth 环境配置：

```dotenv
VITE_OAUTH_ISSUER=http://localhost:30000
VITE_OAUTH_CLIENT_ID=vue-oauth-client
VITE_OAUTH_REDIRECT_URI=http://localhost:5173/
VITE_OAUTH_POST_LOGOUT_REDIRECT_URI=http://localhost:5173/
VITE_OAUTH_SCOPE=openid profile email offline_access
VITE_OAUTH_RESPONSE_TYPE=code
```

注册并解析 OAuth 服务：

```ts
import { createAbpApp, provideAbpCore, readEnvironment } from '@abp/core'
import { ABP_OAUTH, provideAbpOAuth } from '@abp/oauth'

const app = createAbpApp(
  provideAbpCore({ environment: readEnvironment() }),
  provideAbpOAuth({
    settings: {
      loadUserInfo: true,
    },
  }),
)

const oauth = app.resolve(ABP_OAUTH)
await oauth.initialize()

if (!oauth.isAuthenticated) {
  await oauth.login()
}

const user = await oauth.handleLoginCallback()
await oauth.refreshToken()
await oauth.logout()
```

`provideAbpOAuth({ attachAccessToken: false })` 可关闭默认 Bearer 拦截器；`userStorePrefix` 与 `stateStorePrefix` 可自定义 `AbpStorage` key 前缀。

登录方式由 `VITE_OAUTH_RESPONSE_TYPE` 控制：

- `code`：登录页组件调用 `AuthService.init()` 后直接跳转到 SSO；
- `password`：显示用户名和密码登录组件，通过 OIDC 密码模式调用 token 端点。

## 测试方法

```powershell
pnpm test
pnpm exec vitest run packages/oauth
pnpm check
```

真实授权码 + PKCE 流程集成测试需要先启动 `oidc-mock-server`（默认 `http://localhost:4011`）：

```powershell
pnpm test:oauth:integration
```

## 构建方法

```powershell
pnpm build:packages
```

构建入口为 `src/public-api.ts`，输出为 `dist/public-api.js` 与类型声明。
