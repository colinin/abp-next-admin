# @abp/core

## 模块作用

`@abp/core` 是 ABP 的 uni-app 基础设施子包，提供模块系统与依赖注入、运行环境、配置和会话状态、权限、本地化、时间、HTTP、存储、路由契约及公共模型，供应用宿主和其他子包复用。

## 能力

- 应用组合：`createAbpApp()`、`defineAbpModule()`、`provideAbpCore()` 与声明式 provider；
- IoC：基于 tsyringe 的单例、瞬时、解析域和容器域生命周期，重导出 `container`、`inject`、`injectable` 等 API；
- 环境与配置：`AbpEnvironmentService`、`readEnvironment()`、`AbpConfigStateService`、应用配置 / 本地化 / 租户 API 客户端；
- 会话与权限：`AbpSessionStateService`、`AbpPermissionService`、`AbpMultiTenancyService`；
- 路由契约：`AbpRouterService` / `ABP_ROUTER` 定义页面跳转、页面重定向、返回上一页和首页跳转，具体实现由主应用注册；
- 本地化：`AbpLocalizationService`，支持资源继承、UI 文本覆盖、语言切换和参数插值；
- 时间与网络：`AbpTimeService`、`AbpTimezoneService`、`AbpInternetConnectionService`、`AbpHtmlEncodingService`；
- HTTP：`AlovaHttpService` 与 `ABP_HTTP`，统一封装请求、响应、错误上报和 `apiName` 地址解析；
- 拦截器：ABP `WrapResult` 解包、`RemoteServiceError` 解析、业务错误和 HTTP 状态错误；
- 基础组件：`ABP_CLOCK`、`ABP_STORAGE`、`ABP_HTTP_ERROR_REPORTER` 等 Token 与服务；
- 公共模型：`models/abp.models.ts` 提供 `EntityDto`、审计 DTO、`ListResultDto`、`PagedResultDto`、`PagedAndSortedResultRequestDto` 等 ABP Application.Dtos 基础类型；
- 工具：环境与 URL、深度合并、字符串插值、HTML 转义、生成器、日期格式和 `AbpValidators`。

## 使用说明

组合根创建应用并注册 core：

```ts
import { createAbpApp, provideAbpCore, readEnvironment } from '@abp/core'

const environment = readEnvironment()

const app = createAbpApp(
  provideAbpCore({
    environment,
    interceptors: [],
  }),
)
```

解析服务或 HTTP 客户端：

```ts
import { ABP_HTTP, ABP_ROUTER, ABP_TIME, container } from '@abp/core'

const http = container.resolve(ABP_HTTP)
const time = container.resolve(ABP_TIME)
const router = container.resolve(ABP_ROUTER)

const list = await http.get('/api/demo', { apiName: 'default' })
const text = time.format('2026-01-02T03:04:05Z', 'yyyy-LL-dd HH:mm', 'UTC')
await router.navigateTo('/pages/demo/index')
```

`ABP_ROUTER` 没有 core 默认实现，由主应用提供 `AbpRouterService` 实现并注册。业务模块通过自定义模块或 `provideAbpCore({ interceptors })` 追加请求、响应拦截器；服务与类型统一从 `@abp/core` 导入。

## 测试方法

```powershell
pnpm test
pnpm exec vitest run packages/core
pnpm check
```

## 构建方法

```powershell
pnpm build:packages
```

构建入口为 `src/public-api.ts`，输出为 `dist/public-api.js` 与类型声明。
