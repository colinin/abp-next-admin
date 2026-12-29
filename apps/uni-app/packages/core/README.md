# @abp/core

## ℹ️ Description

`@abp/core` 是 ABP 的第一个 pack，也是后续业务 pack 的共同基础设施。它按照 `packages/*`、`src/public-api.ts` + `src/lib/*` 结构组织，向外提供：

- 面向 tsyringe 的模块组合 API：`createAbpApp()`、`defineAbpModule()`、`provideAbpCore()`；
- 声明式 provider（值、类、工厂、别名）与生命周期映射；
- 响应式环境服务 `AbpEnvironmentService` 及 `readEnvironment()`；
- 跨端同步存储 `ABP_STORAGE` 与可替换时钟 `ABP_CLOCK`；
- 应用配置状态 `AbpConfigStateService`、权限 `AbpPermissionService`、会话 `AbpSessionStateService`、多租户 `AbpMultiTenancyService`；
- 本地化 `AbpLocalizationService`，含 `baseResources` 继承、UI 文本覆盖与 `{0}` 插值；
- 时间与时区 `AbpTimeService` / `AbpTimezoneService`、跨端联网状态 `AbpInternetConnectionService`、纯字符串 HTML 编解码与校验器；
- 基于 Alova + uni-app 适配器的 `ABP_HTTP` 服务与请求 / 响应钩子；
- HTTP 错误汇总 `AbpHttpErrorReporterService`；
- ABP 协议的 `_AbpWrapResult`、`_AbpErrorFormat` 响应拦截器；
- `models/abp.models.ts` 中的 ABP Application.Dtos 基础类型：`EntityDto`、审计 DTO、`PagedResultDto`、`PagedAndSortedResultRequestDto`、`ListResultDto` 等；带主键的泛型 DTO 不提供默认键类型，由继承 DTO 显式声明，例如 `ExtensibleFullAuditedEntityDto<string>`；
- 常用 tsyringe API 与类型重导出。

包入口是 `dist/public-api.js`（类型 `dist/public-api.d.ts`），当前版本 `0.1.0`，在仓库内以 `private: true` 使用。宿主开发服务器通过 Vite alias 直接加载 `src/public-api.ts`，因此编辑源码不需要先构建 dist。

## 📦 结构

```text
src/
├─ public-api.ts                 # 唯一公共出口（同时加载 reflect-metadata）
└─ lib/
   ├─ app/
   │  ├─ create-abp-app.ts        # 创建容器、注册模块、返回 AbpApplication
   │  └─ tsyringe-injector.ts     # AbpInjector 的 tsyringe 适配
   ├─ providers/
   │  ├─ define-abp-module.ts     # 不可变模块描述
   │  ├─ collect-modules.ts       # imports 展开与循环检测
   │  ├─ register-provider.ts     # 声明式 provider → tsyringe
   │  └─ provide-abp-core.ts      # 默认 core 模块
   ├─ clients/                   # application-configuration / localization / tenant API 客户端
   ├─ models/                    # 配置、会话、权限、HTTP、环境、provider 与 abp.models DTO 基础类型
   ├─ tokens/                    # 每个 Token 一个文件 + index barrel
   ├─ services/                  # 17 个服务：环境/配置/权限/会话/本地化/网络/时间/HTTP 等
   ├─ interceptors/              # result、remote error 与响应读取工具
   ├─ validators/                # 与 UI 框架无关的 AbpValidators
   └─ utils/                     # 响应式存储、深度合并、字符串、本地化、生成器等
```

项目内只从 `@abp/core` 导入，不直接引用 `packages/core/src` 或 `dist` 的内部文件。

## 🧭 从 `@abp/ng.core` 移植的范围

| 类别        | 已移植到本包                                                                                                                                                 | 未移植（Angular / Web 专属）                                                                                                                                                          |
| ----------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 配置与状态  | `AbpConfigStateService` + application-configuration / localization 客户端                                                                                    | NgRx / RxJS 流；`refreshAppState()` 改为返回 Promise，`$` getter 返回 Vue `ComputedRef`                                                                                               |
| 身份与租户  | `AbpSessionStateService`（用 `ABP_STORAGE` 持久化）、`AbpPermissionService`、`AbpMultiTenancyService`、tenant 查询客户端                                     | AuthGuard、PipeToLogin、Cookie / SSR 状态；OAuth2/OIDC 由独立 pack `@abp/oauth` 提供                                                                                                  |
| 本地化      | `AbpLocalizationService`、`createLocalizer*`、`interpolate`、`getLocaleDirection`、`baseResources` 合并、UI 覆盖                                             | Angular Pipe、`registerLocaleData`、基于 DOM 的 UI 资源加载                                                                                                                           |
| 环境与 HTTP | `AbpEnvironmentService` 全部 getter，`AlovaHttpService`、请求/响应钩子、ABP 响应拦截器、`AbpHttpErrorReporterService`                                        | Angular `HttpClient` / `HttpRequest` / `RestService`（由 Alova 实现替代）、Angular Http 拦截器、XSRF / SSR transfer-state                                                             |
| 时间与网络  | `AbpTimeService`（Luxon）、`AbpTimezoneService`（改用 `ABP_STORAGE`）、`AbpInternetConnectionService`（uni 网络 API）                                        | 浏览器 Cookie 时区、`navigator.onLine` / window 事件                                                                                                                                  |
| 工具与校验  | `deepMerge` / `deepEqual`、`interpolate` / `createTokenParser`、`uuid` / `generateHash` / `generatePassword`、`ReactiveStore`、日期格式工具、`AbpValidators` | Angular Forms 的 `ValidatorFn` 外壳；`downloadBlob` / DOM / 路由 / SSR 工具                                                                                                           |
| UI 与路由   | 无                                                                                                                                                           | components、directives、pipes、guards、layouts、routes handler、DOM insertion / projection、replaceable components、title strategy、route-based culture、lazy loading、window service |

说明：`AbpPermissionService.filterItemsByPolicy$()`、`AbpLocalizationService.get()` 等 `$` 方法返回 `ComputedRef`，不是 RxJS Observable；监听 API 用返回取消函数的回调式 `onChange` / `onError` 取代 `Subscription`。`AbpValidators` 接收值并返回错误对象 / `null`，不再依赖 `AbstractControl`。

## 🚀 快速开始

在工作区根目录安装后 `postinstall` 已构建本包。如果手动使用：

```powershell
pnpm build:packages
pnpm test
```

组合根只需创建一个应用：

```ts
import { createAbpApp, provideAbpCore, readEnvironment } from '@abp/core'

createAbpApp(
  provideAbpCore({
    environment: readEnvironment(),
  }),
)
```

页面 / 其他模块通过 Token 解析：

```ts
import { ABP_CLOCK, ABP_ENVIRONMENT, ABP_HTTP, container } from '@abp/core'

const env = container.resolve(ABP_ENVIRONMENT)
const clock = container.resolve(ABP_CLOCK)
const http = container.resolve(ABP_HTTP)
```

下文示例默认已从 `@abp/core` 导入 `container`，直接调用 `container.resolve(token)` 获取服务。

`createAbpApp(...modules)` 的执行顺序：

1. 重置全局 tsyringe 容器并创建 `TsyringeInjector`；
2. 把 `ABP_INJECTOR` 注册为当前注入器；
3. 深度优先展开模块 `imports`（依赖在前、按对象去重、检测循环）；
4. 按展开顺序注册各模块的 providers；
5. 返回实现 `AbpApplication` 的应用描述：`injector`、`modules`、`resolve(token)`、`dispose()`。

后注册的同名 Token 会覆盖先注册者；`ABP_INJECTOR` 是保留 Token，业务模块不能覆盖。容器是进程级单例，再次调用 `createAbpApp()` 会重置它；`app.dispose()` 清空注册和缓存实例。

## 模块与 provider

```ts
import { createToken, defineAbpModule, type AbpProvider } from '@abp/core'

const GREETING = createToken<string>('feature.greeting')

const providers: readonly AbpProvider[] = [
  { provide: 'FEATURE_NAME', useValue: 'greeting' },
  { provide: GREETING, useFactory: () => 'Hello from ABP' },
]

export const greetingModule = defineAbpModule({
  name: 'feature:greeting',
  providers,
})
```

`defineAbpModule({ name, imports?, providers? })` 会校验名称非空、imports 都是有效模块，并冻结模块、imports 与 providers 数组。

| provider 形式 | 写法                                        | 生命周期 / 说明                                               |
| ------------- | ------------------------------------------- | ------------------------------------------------------------- |
| 值            | `{ provide, useValue }`                     | 永远返回同一个值                                              |
| 类            | `{ provide, useClass, scope? }`             | 默认 `singleton`；支持 `transient`、`resolution`、`container` |
| 工厂          | `{ provide, useFactory(injector), scope? }` | 默认 `singleton`；仅支持 `singleton` 与 `transient`           |
| 别名          | `{ provide, useExisting }`                  | 复用另一个 Token 的解析结果                                   |

工厂收到的是受限的 `AbpInjector`（仅 `resolve` / `has`），而不是裸 tsyringe 容器。`scope` 映射到 `Lifecycle`：`singleton → Singleton`、`transient → Transient`、`resolution → ResolutionScoped`、`container → ContainerScoped`。

服务类使用 `@injectable()` 与显式 `@inject(TOKEN)`。例如：

```ts
import { inject, injectable } from '@abp/core'

@injectable()
export class GreetingService {
  constructor(@inject(ABP_ENVIRONMENT) private readonly environment: AbpEnvironmentService) {}

  public hello(): string {
    return `Hello, ${this.environment.snapshot.application.name}`
  }
}
```

宿主应通过 `createAbpApp()` 启用模块，再从 `@abp/core` 导入 `container`，由 `container.resolve()` 解析；不要直接 `new` 服务或绕过模块注册修改 tsyringe 容器，否则生命周期与测试隔离都不可控。

## `provideAbpCore()` 与 Token

```ts
import { provideAbpCore, type AbpEnvironment } from '@abp/core'

const environment: AbpEnvironment = {
  production: false,
  application: { name: 'ABP' },
  apis: { default: { url: 'https://api.example.com' } },
}

const coreModule = provideAbpCore({
  environment,
  interceptors: [AUTH_INTERCEPTOR],
})
```

`AbpCoreOptions`：

- `environment?: AbpEnvironment | null`：初始环境；省略或 null 时使用空环境；
- `interceptors?: readonly InjectionToken<AbpHttpInterceptor>[]`：追加在默认拦截器之后，Token 或 `@injectable()` 类均可，但必须已有对应 provider / 可被 tsyringe 解析。

| Token                     | 类型                           | `provideAbpCore()` 注册的默认实现                    |
| ------------------------- | ------------------------------ | ---------------------------------------------------- |
| `ABP_INJECTOR`            | `AbpInjector`                  | 每次 `createAbpApp()` 自动注册                       |
| `ABP_CORE_OPTIONS`        | `AbpCoreOptions`               | 传入 `provideAbpCore()` 的 options 对象              |
| `ABP_CLOCK`               | `AbpClock`                     | `SystemClock`                                        |
| `ABP_STORAGE`             | `AbpStorage`                   | `UniStorageService`                                  |
| `ABP_ENVIRONMENT`         | `AbpEnvironmentService`        | 使用 `ABP_CORE_OPTIONS` 的环境                       |
| `ABP_SESSION_STATE`       | `AbpSessionStateService`       | 语言 / 租户会话，持久化到 `ABP_STORAGE`              |
| `ABP_CONFIG_STATE`        | `AbpConfigStateService`        | 空配置，可由 `setState()` / `refreshAppState()` 填充 |
| `ABP_PERMISSION`          | `AbpPermissionService`         | 基于配置 `auth.grantedPolicies` 判断                 |
| `ABP_LOCALIZATION`        | `AbpLocalizationService`       | 后端资源 + `addLocalization()` UI 覆盖               |
| `ABP_MULTI_TENANCY`       | `AbpMultiTenancyService`       | 按名称 / ID 查询租户并刷新配置                       |
| `ABP_TIMEZONE`            | `AbpTimezoneService`           | UTC 时钟、设置项、IANA 时区与手动覆盖                |
| `ABP_TIME`                | `AbpTimeService`               | 基于 Luxon 的 `now` / `toZone` / `format*`           |
| `ABP_INTERNET_CONNECTION` | `AbpInternetConnectionService` | `uni.getNetworkType` + 网络状态监听                  |
| `ABP_HTML_ENCODING`       | `AbpHtmlEncodingService`       | 纯字符串 HTML 实体编解码                             |
| `ABP_HTTP_ERROR_REPORTER` | `AbpHttpErrorReporterService`  | 记录 `AlovaHttpService` 抛出的错误                   |
| `ABP_HTTP`                | `AbpHttp`                      | `AlovaHttpService`                                   |
| `ABP_HTTP_INTERCEPTORS`   | `AbpHttpInterceptor` 多绑定    | 两个默认 ABP 拦截器 + 追加项                         |

`provideAbpCore()` 同时把服务类本身注册为可注入 Token（如 `AbpPermissionService`、`AbpConfigStateService`），以及三个 API 客户端 `AbpApplicationConfigurationService`、`AbpApplicationLocalizationService`、`AbpTenantService`。如果不把 `provideAbpCore()` 放进 `createAbpApp()`，除 `ABP_INJECTOR` 外上述服务都不会注册。

## 环境：`AbpEnvironment` / `readEnvironment()`

`createToken` 风格的全局标识由 `createToken<T>(description)` 生成，内部是 `Symbol.for('abp:<description>')`，因此同一 description 多次加载仍指向同一个 Token；description 不能为空白。

`readEnvironment(source?)` 从 `VITE_*` 变量得到环境，默认 `source` 是 Vite 的 `import.meta.env`。字段映射如下：

| 环境变量                                  | `AbpEnvironment` 字段               | 缺省                   |
| ----------------------------------------- | ----------------------------------- | ---------------------- |
| `VITE_APP_NAME`                           | `application.name`                  | `''`                   |
| `VITE_APP_PRODUCTION`                     | `production`                        | `import.meta.env.PROD` |
| `VITE_APP_BASE_URL`                       | `application.baseUrl`               | 不设置                 |
| `VITE_APP_LOGO_URL`                       | `application.logoUrl`               | 不设置                 |
| `VITE_API_DEFAULT_URL`                    | `apis.default.url`                  | `''`                   |
| `VITE_OAUTH_ISSUER`                       | `oAuthConfig.issuer`                | 不设置                 |
| `VITE_OAUTH_CLIENT_ID`                    | `oAuthConfig.clientId`              | 不设置                 |
| `VITE_OAUTH_REDIRECT_URI`                 | `oAuthConfig.redirectUri`           | 不设置                 |
| `VITE_OAUTH_POST_LOGOUT_REDIRECT_URI`     | `oAuthConfig.postLogoutRedirectUri` | 不设置                 |
| `VITE_OAUTH_SCOPE`                        | `oAuthConfig.scope`                 | 不设置                 |
| `VITE_OAUTH_RESPONSE_TYPE`                | `oAuthConfig.responseType`          | 不设置                 |
| `VITE_LOCALIZATION_DEFAULT_RESOURCE_NAME` | `localization.defaultResourceName`  | 不设置                 |

字符串会 trim 且空字符串视作未设置；`VITE_APP_PRODUCTION` 识别 `true/1`、`false/0`（不区分大小写），其他值回落到 `source.PROD`。

`AbpEnvironmentService`（`ABP_ENVIRONMENT`）由 `@injectable()` 装饰，构造参数注入 `ABP_CORE_OPTIONS`：

```ts
const environment = container.resolve(ABP_ENVIRONMENT)

environment.snapshot // 当前 AbpEnvironment
environment.environment$ // ComputedRef<AbpEnvironment>
environment.getApiUrl('reports') // 按 apiName 取 URL，缺省回退 default
environment.getApiUrl$('reports') // ComputedRef<string>
environment.getIssuer() // 末尾自动补 `/`
environment.getIssuer$()
environment.set(nextEnvironment) // 整体替换并触发响应式更新
const stop = environment.onChange((next, previous) => {
  /* ... */
})
stop()
```

`onChange` 使用同步 watch，订阅时不会立即执行；只在引用替换时触发，不深度监听对象内部字段。`AbpEnvironment` 的 `application`、`apis`、`oAuthConfig`、`localization` 均允许额外键，方便应用扩展。

## 配置状态：`AbpConfigStateService`

`ABP_CONFIG_STATE` 管理 ABP 的 `ApplicationConfigurationDto` 等价结构：`localization`、`auth`、`setting`、`currentUser`、`features`、`globalFeatures`、`multiTenancy`、`currentTenant`、`clock`、`timing` 等字段。初始快照为 `{}`，不会在解析服务时主动发请求。

```ts
const config = container.resolve(ABP_CONFIG_STATE)

config.setState({
  auth: { grantedPolicies: { 'App.Users.Read': true } },
  setting: { values: { 'App.Title': 'ABP' } },
  features: { values: { 'App.Feature': 'true' } },
})

config.getAll() // 当前完整配置
config.getOne('currentUser') // 按 key 取顶层字段
config.getDeep('currentUser.userName') // 按点路径 / 字符串数组取深层字段
config.getFeature('App.Feature') // string | undefined
config.getFeatures(['App.Feature']) // { 'App.Feature': 'true' }
config.getFeatureIsEnabled('App.Feature') // 'true' 才为 true
config.getSetting('App.Title')
config.getSettings('App.') // key 包含关键字的所有设置
config.getGlobalFeatureIsEnabled('Global.One')
```

- 同步方法：`getAll()`、`getOne(key)`、`getDeep(keys)`、`getFeature(key)`、`getFeatures(keys)`、`getFeatureIsEnabled(key)`、`getSetting(key)`、`getSettings(keyword?)`、`getGlobalFeatures()`、`getGlobalFeatureIsEnabled(key)`；
- 对应 `$` 方法返回 `ComputedRef`：`getAll$()`、`getOne$(key)`、`getDeep$(keys)`、`getFeature$(key)`、`getFeatures$(keys)`、`getFeatureIsEnabled$(key)`、`getSetting$(key)`、`getSettings$(keyword?)`、`getGlobalFeatures$()`、`getGlobalFeatureIsEnabled$(key)`；
- `setState(config)` 整体替换，`patchState(partial)` 浅合并，`reset()` 清空，`onChange(listener)` 订阅替换并返回取消函数；
- `async refreshAppState(preferredLanguage?: string)` 调 `GET /api/abp/application-configuration`（`includeLocalizationResources=false`），再按 `preferredLanguage`（未传入时用返回的 `localization.currentCulture.cultureName`）调用一次 `GET /api/abp/application-localization`，合并两个结果后写入状态，并把 `AbpApplicationConfiguration.currentTenant` 同步写入 `AbpSessionStateService` 的 tenant；`defaultResourceName` 缺失时回退到 `Environment.localization.defaultResourceName`；
- `async refreshLocalization(language)` 只刷新指定语言的资源并合并进当前配置。

三个客户端由 `provideAbpCore()` 注册并复用 `ABP_HTTP`：`AbpApplicationConfigurationService`、`AbpApplicationLocalizationService`、`AbpTenantService`。请求统一使用 `apiName: 'abp'`（环境未定义 `apis.abp` 时按环境规则回退 default）。ABP 后端未启用或无需配置时，业务可直接 `setState()` 注入静态配置。

## 权限、会话与多租户

### `AbpPermissionService`（`ABP_PERMISSION`）

```ts
const permissions = container.resolve(ABP_PERMISSION)

permissions.getGrantedPolicy('App.Users.Read')
permissions.getGrantedPolicy('App.Users.Read && App.Users.Edit')
permissions.getGrantedPolicy('App.Users.Edit || App.Users.Create')
permissions.filterItemsByPolicy(items) // 每项可带 requiredPolicy
permissions.getGrantedPolicy$('App.Users.Read')
permissions.filterItemsByPolicy$(items)
```

空 / 未定义的策略视为放行，未知策略为 `false`。支持 `||`、`&&` 及嵌套组合，其中 `&&` 优先级更高（比 ABP 原实现的单一运算符限制更宽松）。`filterItemsByPolicy()` 会用 `AbpHasPolicy.requiredPolicy` 过滤；`$` 版本随 `auth.grantedPolicies` 更新。

### `AbpSessionStateService`（`ABP_SESSION_STATE`）

```ts
const session = container.resolve(ABP_SESSION_STATE)
session.getLanguage()
session.setLanguage('zh-Hans')
session.getTenant()
session.setTenant({ id: 'tenant-1', name: 'Acme', isAvailable: true })
session.onLanguageChange((next, previous) => {})
session.onTenantChange((next, previous) => {})
session.clear()
```

状态是 `{ language: string, tenant: AbpCurrentTenant | null }`。构造时从 `ABP_STORAGE` 的 `abp.session` key 读取，忽略非法结构；`setLanguage` / `setTenant` 仅在值变化时写入并触发对应监听。去除了 Web 端 `document.documentElement.lang` 同步，其余状态语义保持。`getLanguage$()` / `getTenant$()` 返回 `ComputedRef`。

### `AbpMultiTenancyService`（`ABP_MULTI_TENANCY`）

```ts
const tenancy = container.resolve(ABP_MULTI_TENANCY)
await tenancy.setTenantByName('Acme')
await tenancy.setTenantById('tenant-1')
```

- 查询 `GET /api/abp/multi-tenancy/tenants/by-name/{name}` 或 `/by-id/{id}`；
- 只有 `success: true` 时写入会话租户 `{ id, name, isAvailable: true }` 并 `await configState.refreshAppState()`；失败时返回原始结果、不改会话与配置；
- `getTenant()` / `getTenant$()` 代理会话中的当前租户。域名模板、URL 查询参数解析属于 Web 路由能力，未移植。

## 本地化：`AbpLocalizationService`

```ts
const l10n = container.resolve(ABP_LOCALIZATION)

l10n.instant('App::Hello', 'ABP')
l10n.instant({ key: 'App::Missing', defaultValue: 'Fallback' })
l10n.get('App::Hello', 'ABP') // ComputedRef<string>
l10n.setLanguage('tr')
const stop = l10n.onLanguageChange((next, previous) => {})

l10n.addLocalization([
  {
    culture: 'tr',
    resources: [{ resourceName: 'App', texts: { Hello: 'Merhaba {0}' } }],
  },
])
```

- 后端资源来自 `ConfigState.localization.resources`（也兼容 legacy `localization.values`），`baseResources` 递归继承；循环引用有保护；
- `addLocalization()` 注册的 UI 文本在**当前语言**覆盖后端同名资源，后添加者覆盖先添加者；读取方法依赖 Vue 响应式，`get()` / `getResource$()` / `localize()` 会随语言、配置与 UI 文本更新；
- 当前语言优先取 Session 的 `language`，为空时回退 `ConfigState.localization.currentCulture.cultureName`；
- 键解析：`Resource::Key`，`_::Key` 直接返回 key，纯字符串不带 `::` 直接返回；`{0}` / `{1}` 插值来自 `interpolate()`，空文本或缺失时使用默认值 / key；`localizeSync(resourceName, key, defaultValue)` 与 `localizeWithFallbackSync(resourceNames, keys, defaultValue)` 保留 ABP 的资源回退顺序（末尾自动追加 `defaultResourceName`）；
- `getLanguage()` / `getLanguage$()`、`onLanguageChange()` 是会话语言状态的代理；`setLanguage()` 只切换会话语言，远端资源可通过 `configState.refreshLocalization(language)` 主动更新；
- 纯函数 `createLocalizer`、`createLocalizerWithFallback`、`getLocaleDirection`、`resolveLocalizationResource`、`mergeLocalizationResource` 也从根入口导出，便于脱离容器使用。

## 时间、时区、网络与编码

### `AbpTimeService`（`ABP_TIME`）

```ts
const time = container.resolve(ABP_TIME)
time.now('UTC')
time.toZone('2026-01-02T03:04:05.000Z', 'Asia/Shanghai')
time.format('2026-01-02T03:04:05.000Z', 'yyyy-LL-dd HH:mm', 'UTC')
time.formatDateWithStandardOffset(value, 'yyyy-LL-dd HH:mm', 'Asia/Shanghai')
time.formatWithoutTimeZone('2024-01-02T03:04:05', 'yyyy-LL-dd HH:mm')
```

基于 Luxon `DateTime`（新增 `luxon` 3.7.2 依赖），返回 `DateTime` 实例；locale 取本地化服务的当前语言，未选择时为 `en`。`formatWithoutTimeZone` 保留 Luxon 原实现的“保留本地钟面时间”语义。

### `AbpTimezoneService`（`ABP_TIMEZONE`）

- `isUtcClockEnabled` / `isUtcClockEnabled$`：`ConfigState.clock.kind === 'Utc'`；
- `timezone` / `timezone$`：非 UTC 时钟时取设备本地 IANA 时区 `Intl.DateTimeFormat().resolvedOptions().timeZone`；UTC 时钟下按“手动选择 → `timing.timeZone.iana.timeZoneName` → 设置 `Abp.Timing.TimeZone` → 设备时区”回退；
- `setTimezone(iana)` 只在 UTC 时钟开启时生效，并把选择写入 `ABP_STORAGE` 的 `abpTimezone`（替代浏览器 Cookie）；`getBrowserTimezone()` 仍可显式查询设备时区。

### `AbpInternetConnectionService`（`ABP_INTERNET_CONNECTION`）

```ts
const network = container.resolve(ABP_INTERNET_CONNECTION)
await network.refresh()
network.isOnline
network.networkType
network.networkStatus$ // ComputedRef<boolean>
network.networkType$ // ComputedRef<string>
const stop = network.onChange((online, type) => {})
network.dispose()
```

用 `uni.getNetworkType` 初始化并监听 `uni.onNetworkStatusChange`，`dispose()` 调用 `uni.offNetworkStatusChange` 移除同一个回调。初始 `networkType` 为 `'unknown'`，`'none'` 或 `isConnected:false` 视为离线；每次事件只触发一次 `onChange`。

### `AbpHtmlEncodingService`（`ABP_HTML_ENCODING`）

`encode(value)` 转义 `& < > " '`，`decode(value)` 解码对应实体；纯字符串实现，不触碰 DOM。空字符串原样返回。

### `AbpHttpErrorReporterService`（`ABP_HTTP_ERROR_REPORTER`）

`AlovaHttpService` 通过该服务记录请求链路抛出的错误（请求钩子、响应钩子、HTTP 状态错误等）。API：`reportError(error)`、`onError(listener)`（返回取消函数）、`errors`、`errors$`（`ComputedRef<readonly unknown[]>`）、`lastError`、`clear()`。不依赖 Angular `HttpErrorResponse`。

## HTTP：`AlovaHttpService`

```ts
import { ABP_HTTP, container } from '@abp/core'

const http = container.resolve(ABP_HTTP)

interface Todo {
  id: number
  title: string
}

const todo = await http.get<Todo>('/todos/1', {
  params: { lang: 'zh-CN' },
  headers: { Authorization: 'Bearer token' },
  timeout: 8000,
  apiName: 'reports',
})

await http.post<Todo>('/todos', { title: 'created' })
await http.put<Todo>('/todos/1', { id: 1, title: 'replaced' })
await http.patch<Todo>('/todos/1', { title: 'patched' })
await http.delete('/todos/1')
await http.request<Todo>({ url: '/todos/2', method: 'GET' })
```

- `AbpRequestConfig` 是 alova 原生 `AlovaMethodCommonConfig` 与 uni-app 适配器 `UniappConfig` 的交叉类型，仅额外扩展 `apiName?: string`；`headers`、`params`、`data`、`timeout`、`cacheFor`、`name`、`meta` 等字段直接交给 alova。
- `get/post/put/patch/delete` 返回 `Promise<T>`，已取响应体 `data`。
- 请求发起前按 `environment.getApiUrl(apiName)` 与路径拼成绝对 URL，再交给 alova；不会修改共享 alova 实例的 `options.baseURL`，因此并发请求不同 `apiName` 不会串地址。绝对 URL / 协议相对 URL 原样使用；缺省或未知 `apiName` 回退 default。
- 默认 `cacheFor: null` 关闭 alova 缓存；可在单次请求上传原生 `cacheFor`。
- 仅 `statusCode` 为 200–299 算成功；其余在全部响应钩子执行后抛 `HttpStatusError`，字段 `statusCode` 与 `response` 保留原始结果。
- `@alova/adapter-uniapp` 走 `uni.request`。微信小程序 / App 真机需要按平台要求配置 request 合法域名或网络权限。

### 请求 / 响应钩子

```ts
import { createToken, defineAbpModule, provideAbpCore, type AbpHttpInterceptor } from '@abp/core'

const TRACE = createToken<AbpHttpInterceptor>('app.trace')

const traceInterceptor: AbpHttpInterceptor = {
  onRequest(config) {
    config.headers = { ...config.headers, 'X-Trace-Id': 'trace-1' }
  },
  onResponse(response) {
    return { ...response, data: { data: response.data } }
  },
}

const app = createAbpApp(
  defineAbpModule({
    name: 'app:trace',
    providers: [{ provide: TRACE, useValue: traceInterceptor }],
  }),
  provideAbpCore({
    environment,
    interceptors: [TRACE],
  }),
)
```

- `AbpHttpInterceptor.onRequest?` / `onResponse?` 各自支持单个函数或函数数组，可同步或异步；按数组与拦截器顺序执行，以拦截器实例作为 `this` 调用。
- 请求钩子的返回 `undefined` 表示沿用原配置，返回新对象则替换后传给下一个钩子。响应钩子同理，但第二个参数还会收到 alova `Method` 实例。
- 任一响应钩子抛出的 `AbpBusinessError`、`AbpRemoteError` 或其他异常都会保持原实例向上抛出，后续响应钩子不再执行；`AlovaHttpService.request()` 会先记录到 `AbpHttpErrorReporterService`，再以同一错误实例 reject 给调用方。
- `buildInterceptorProviders(extra)` 负责把默认与追加拦截器映射为 `ABP_HTTP_INTERCEPTORS` 的 `useExisting` 多绑定；`DEFAULT_HTTP_INTERCEPTORS` 默认包含 `AbpResultInterceptor`、`AbpRemoteErrorInterceptor`。
- 可通过 `container.resolveAll(ABP_HTTP_INTERCEPTORS)` 查看最终的拦截器实例顺序。

### ABP 响应拦截器

`AbpResultInterceptor` 对应 `_AbpWrapResult: true`：

```ts
interface AbpResult<TResult = unknown> {
  code: string | number
  message: string
  details?: string | null
  errorData?: Record<string, unknown> | null
  result?: TResult
}
```

- `code` 为 `0` / `'0'` 时返回一个新响应对象，把 `data` 替换成 `result`，不修改原对象；
- 其他 code 抛 `AbpBusinessError`，携带 `code`、`details`、`errorData`、`payload`（完整 `AbpResult` 载荷）与 `response`；
- 响应头 / 字段名大小写不敏感，布尔 `true` 或字符串 `'true'` 识别为启用，JSON 字符串响应体同样支持。

`AbpRemoteErrorInterceptor` 对应 `_AbpErrorFormat: true`：

- 解析 `AbpErrorEnvelope.error`，抛 `AbpRemoteError`，错误 message 优先使用后端 `error.message`；
- 保留 `code`、`details`、`data`、`validationErrors`、`envelope` 与原始 `response`；`validationErrors` 为 `{ message: string; members: string[] }[]`；
- 头部值非 true 或不存在时原响应直接透传给下一个拦截器。

两个拦截器均用 `@injectable()` 装饰，会在 `provideAbpCore()` 中作为 tsyringe provider 注册；服务是通过 `@injectAll(ABP_HTTP_INTERCEPTORS)` 拿到按注册顺序排列的实例数组的。

## 时钟与存储

```ts
import { ABP_CLOCK, ABP_STORAGE, container } from '@abp/core'

const clock = container.resolve(ABP_CLOCK)
const now: Date = clock.now()

const storage = container.resolve(ABP_STORAGE)
storage.write('profile', { name: 'Abp' })
storage.read<{ name: string }>('profile')
storage.has('profile')
storage.keys()
storage.remove('profile')
storage.clear()
```

- `AbpClock` 只有 `now(): Date`，`SystemClock` 默认返回系统时间；测试或业务可在后面的模块用 `useValue` 覆盖 `ABP_CLOCK`。
- `AbpStorage` 为同步键值存储，`UniStorageService` 使用 `uni.getStorageSync` / `setStorageSync` / `removeStorageSync` / `clearStorageSync` / `getStorageInfoSync`；`read` 返回 `undefined` 表示 key 不存在，能区分已存的空字符串。`read<T>()` 的泛型只用于由调用方指定读取到的值类型。

## 工具函数

- `readEnvironment(source?)`：详见环境章节；
- `withBaseUrl(baseUrl, path)`：拼接 API 根地址与相对路径，绝对 URL 原样返回；
- `normalizeIssuer(issuer)`：非空 issuer 末尾补 `/`；
- `deepMerge(target, source)`：递归合并普通对象，数组 / 特殊对象整值替换，不修改入参；`deepEqual(left, right)` 支持日期、正则、数组与普通对象；
- `isUndefinedOrEmptyString`、`isNullOrUndefined`、`isNullOrEmpty`、`exists`、`isPlainObject`、`checkHasProp`、`noop`：ABP 的通用判断工具；
- `interpolate(text, params)`、`createTokenParser(format)`、`escapeHtmlChars(value)`：占位符替换、按 `{name}` 模板解析、HTML 文本转义；
- `uuid()`、`generateHash(value)`、`generatePassword(length = 8)`：UUID v4、稳定 32 位哈希、4–128 位随机密码；
- `getShortDateFormat(configState)`、`getShortTimeFormat(configState)`、`getShortDateShortTimeFormat(configState)`：从配置的 `localization.currentCulture.dateTimeFormat` 取格式（`tt → a`）；
- `ReactiveStore<State>`：Vue `shallowRef` + `ComputedRef` 的响应式内部状态容器（`state`、`set`、`patch`、`reset`、`select`、`onChange`），配置 / 会话服务均基于它实现。

### `AbpValidators`

ABP 的校验规则已移植为与 UI 框架无关的工厂：每个工厂返回 `(value) => error | null`，输入类型为 `AbpValidatableValue`（string / number / boolean / bigint / Date / null / undefined），不再要求 Angular `AbstractControl`。

- `validateRequired(options?)` → `{ required: true }`（`allowEmptyStrings` 可放行空串）；
- `validateRange({ minimum, maximum })` → `{ range: { min, max } }`；
- `validateStringLength({ minimumLength, maximumLength })` → `{ minlength | maxlength: { requiredLength } }`；
- `validateMinAge({ age = 18 })` → `{ minAge: { age } }`；
- `validateCreditCard()` → `{ creditCard: true }`（Luhn 校验，允许空格 / 连字符）；
- `validateUniqueCharacter()` → `{ uniqueCharacter: true }`；
- `validateUrl()` → `{ url: true }`（`URL` 解析，接受 http / https / ftp）；
- `validateUsername({ pattern? })` → `{ usernamePattern: { actualValue } }`（默认仅字母数字）；
- `validateEmail()` → `{ email: true }`（替代 Angular `Validators.email`）；
- `AbpValidators` 对象聚合以上工厂，便于按名称引用。

## 构建、类型与测试

```powershell
pnpm build:packages     # tsc -b packages
pnpm dev:packages       # 可选：tsc -b packages --watch --preserveWatchOutput（开发 HMR 不依赖）
pnpm test            # vitest run（全部 pack）
pnpm typecheck
pnpm lint
pnpm format:check
```

构建属性（`tsconfig.base.json`）：`module: ESNext`、`moduleResolution: Bundler`、`target: ES2020`、`strict`、`declaration` + `declarationMap` + `sourcemap`、`experimentalDecorators`、`emitDecoratorMetadata`。相对导入省略 `.js` 是刻意选择，产物面向 Vite / uni-app 打包器，不保证 Node 原生 ESM 直接加载。

源码与测试同目录（`*.spec.ts`）。`packages/core/tsconfig.json` 排除 `src/**/*.spec.ts`，`tsconfig.test.json` 与 Vitest 分别负责测试类型检查和执行；`vite.config.ts` 与 `vitest.config.ts` 都将 tsyringe、`@alova/adapter-uniapp` 固定到 ESM 构建，避免出现两份容器 / 元数据。

当前测试覆盖：

- 模块展开顺序、覆盖、循环检测；
- 值 / 类 / 工厂 / 别名 provider、singleton / transient 生命周期、`@injectable()` 构造注入；
- Token 的 Symbol.for 稳定性；
- 环境变量解析、响应式 API 地址 / issuer、`onChange` 订阅；
- 同步存储读写与空字符串区分；
- Alova GET / POST / PUT / PATCH / DELETE、请求响应钩子顺序与替换、非 2xx 与恢复、并发 apiName 地址隔离、默认不缓存；
- ABP WrapResult 解包 / 业务错误、RemoteServiceError 解包、JSON 字符串 / 大小写不敏感头；
- `provideAbpCore()` 默认注册（所有新服务 / Token）、自定义拦截器集成、模块覆盖、未启用 core 时的隔离；
- 配置状态普通 / 深层读取、features / settings / globalFeatures、响应式 `$` getter、`onChange`、通过模拟 `uni.request` 的配置与本地化刷新；
- 权限单策略、`&&` / `||` 组合、条目过滤与响应式更新；
- 会话持久化与去重写入、语言 / 租户监听、非法存储容错；
- 本地化插值、fallback、`baseResources` 继承与循环保护、UI 覆盖优先级、语言切换响应式；
- 多租户按名称 / ID 查询、刷新配置、失败不污染状态；
- 时区选择优先级与持久化、Luxon 时间转换 / 标准偏移 / 保留本地时间、uni 网络状态与监听清理、HTTP 错误上报；
- 校验器、字符串 / 对象 / 生成器 / 本地化工具、环境变量解析与模板语法。
