# @abp/oauth

## 模块作用

`@abp/oauth` 基于 `oidc-client-ts` 提供 OAuth / OIDC 登录、回调、token 刷新、登出、会话状态和 Bearer 请求拦截能力。

## 测试方法

```powershell
pnpm test
pnpm exec vitest run packages/oauth
```

真实授权码 + PKCE 集成测试需先启动 `oidc-mock-server`（默认 `http://localhost:4011`）：

```powershell
pnpm test:oauth:integration
```

## 构建方法

```powershell
pnpm build:packages
```
