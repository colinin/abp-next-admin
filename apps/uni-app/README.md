# ABP

## 模块作用

`apps/uni-app` 是基于 uni-app Vue 3 的 ABP 跨端宿主应用，面向 H5、App 与微信小程序，负责应用壳层、页面、路由、主题，并组合各 `@abp/*` 子包提供业务能力。

## 测试方法

```powershell
pnpm test
pnpm test:watch
```

OAuth 集成测试需先启动 `oidc-mock-server`（默认 `http://localhost:4011`）：

```powershell
pnpm test:oauth:integration
```

## 构建方法

```powershell
pnpm build:packages
pnpm build:h5
pnpm build:app
pnpm build:mp
pnpm build
pnpm build:wgt
```
