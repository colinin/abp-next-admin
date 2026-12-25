# ABP

`ABP` 是一个按 **pack 化风格**组织的 uni-app monorepo：根目录是 H5 / App / 微信小程序共用的应用宿主，`packages/*` 是独立编译的包，当前包含 `packages/core`（`@abp/core`）与 `packages/oauth`（`@abp/oauth`）。宿主提供基于 OIDC Authorization Code + PKCE 的 SSO 登录页与路由守卫，首页和四个 tabBar 页面可游客访问。

![H5 SSO 登录页桌面端运行截图](./docs/preview-login-desktop.png)

登录页移动端截图见 [docs/preview-login-mobile.png](./docs/preview-login-mobile.png)；个人中心的 [游客态](./docs/preview-mine-guest-mobile.png) 与 [已登录态](./docs/preview-mine-auth-mobile.png) 展示用户卡片；工作台首页见 [桌面端预览](./docs/preview-h5-desktop.png) 与 [移动端预览](./docs/preview-h5-mobile.png)。

## 工程约定

### 包组织风格

| 约定                                                                                                                                   | 在本工程中的落地                                                                                                             |
| -------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------- |
| 根工作区以 `packages/*` 组织独立包                                                                                                     | `pnpm-workspace.yaml` 只登记 `packages/*`，根包是 `abp`                                                                      |
| 包使用 `@abp/<capability>` 或 `@abp/ng.<capability>` 命名                                                                              | `@abp/core` 与独立 OAuth 模块 `@abp/oauth`                                                                                   |
| 包的 `package.json` 描述完整的 npm 元信息：`name`、`version`、`license`、`repository.directory`、`keywords`、`main` / `types`、`files` | `packages/core` 与 `packages/oauth` 都使用相同结构，并各自维护 `README.md`                                                   |
| 源码以 `src/public-api.ts` 作为唯一出口，实现按职责放在 `src/lib/*`                                                                    | 每个 pack 的 `src/public-api.ts` 重导出自身 `lib/*`，OAuth 通过 `@abp/core` 复用容器与存储                                   |
| 用 provider 工厂函数组合能力，调用方只接触公开 Token 与服务契约                                                                        | `provideAbpCore()`、`provideAbpOAuth()`、`defineAbpModule()`、`createAbpApp()` 组合能力；业务通过 `ABP_*` Token 解析         |
| 每个 pack 单独构建、可独立阅读和测试                                                                                                   | `tsc -b packages` 输出 `packages/core/dist` 与 `packages/oauth/dist`；单测放在 `src/lib/*/*.spec.ts`；包文档与根文档分开维护 |

当前有两个 pack：`packages/core` 与依赖它的 `packages/oauth`，`packages/tsconfig.json` 的 `references` 依次为 `./core`、`./oauth`。Vite 的别名扫描会自动发现 `packages/*` 中的新包。

### 工程配置

宿主采用以下配置约定：

- tsconfig 的 `Bundler` 解析、`@/*` 别名、uni 类型与 Volar 插件；
- Oxlint + Oxfmt 代替 ESLint / Prettier；
- uni-helper 插件组合：manifest、components、pages、bundle-optimizer、`@uni-ku/root`；
- UnoCSS 的 uni 预设、图标预设、旧环境兼容与 transformer；
- `App.ku.vue` 通过 `KuRootView` 包裹页面，并在外层挂载跨页面常驻组件。

**实现说明**：`packages/core` 的 API、模块系统、HTTP 服务、拦截器、测试与根应用页面均为独立编写。

## 技术栈

| 能力       | 选型                                                                             |
| ---------- | -------------------------------------------------------------------------------- |
| 跨端框架   | uni-app Vue 3（DCloud 编译器 5.26）                                              |
| 包管理     | pnpm 11 workspace + catalog                                                      |
| 依赖注入   | tsyringe 4.10 + reflect-metadata                                                 |
| 网络请求   | alova 3.5.5 + `@alova/adapter-uniapp` 2.0.18                                     |
| 时间       | Luxon 3.7.2（`AbpTimeService`）                                                  |
| OAuth      | oidc-client-ts 3.5.0（独立 `@abp/oauth` pack，Storage 适配 `AbpStorage`）        |
| UI 组件库  | `@wot-ui/ui` 2.5.1（easycom + Vite 组件解析器）                                  |
| 原子化 CSS | UnoCSS 66.0.0 + `@uni-helper/unocss-preset-uni` + `@unocss/preset-legacy-compat` |
| 代码质量   | Oxlint 1.90（type-aware）+ oxlint-tsgolint、Oxfmt 0.75、vue-tsc、Vitest 3.2      |
| 构建       | Vite 5.2 + DCloud uni CLI                                                        |

## 快速开始

环境要求：Node.js `^22.22.2 || ^24.15.0 || >=26.0.0`，pnpm >= 11。

```powershell
# 在仓库根目录执行
cd apps/ux
pnpm install
pnpm dev:h5
```

安装依赖后，`postinstall` 会执行 `pnpm build:packages`，生成各 pack 的 `dist/public-api.js` 与类型声明。H5 开发服务器默认监听 `http://localhost:5173/`。

如果当前 worktree 没有 `src/manifest.json` / `src/pages.json`（它们在正常开发中是插件生成物），`scripts/ensure-uni-config.mjs` 会从 `scripts/seeds` 复制最小种子；随后 `UniManifest` 与 `UniPages` 按根目录配置覆盖成完整内容。

本地联调前先启动后端（默认 `http://localhost:30000`），并确认后端的 `App:CorsOrigins` 与 `OpenIddict:Applications:VueOAuthClient:RootUrls` 都包含 `http://localhost:5173`。打开 `http://localhost:5173/` 默认进入首页（无需登录）；点击底部“我的”进入个人中心，再点击游客卡片右侧的“去登录”即可进入 SSO 登录页。

## SSO 登录与路由守卫

`src/pages/login/index.vue` 是普通页面，只提供一个 **使用 SSO 登录** 入口，不包含用户名密码表单、租户选择或其他登录方式。界面使用 Wot UI 与 UnoCSS，桌面端双栏、移动端上下堆叠。默认首页是 `pages/index/index`，不包含登录守卫；首页、待办、消息、我的四个 tabBar 页面全部在白名单内，可以游客访问。

登录链路：

1. 游客从“我的”页顶部用户卡片的“去登录”通过 `uni.navigateTo` 进入白名单内的登录页；
2. 点击“使用 SSO 登录”调用 `AbpOAuthService.login()`，浏览器通过 OIDC Authorization Code + PKCE 跳转到 `http://localhost:30000/connect/authorize`，由后端认证中心完成身份校验；
3. 后端重定向到 `.env` 中的 `VITE_OAUTH_REDIRECT_URI=http://localhost:5173/`；
4. `App.vue` 的 `onLaunch` 暂存回调地址并通过 `uni.reLaunch` 打开登录页；登录页读取参数调用 `handleLoginCallback()` 换取 token，把 User 写入 `AbpStorage` 后通过 `uni.switchTab` 进入首页。

`src/kernel.ts` 给 `provideAbpOAuth()` 传入 `settings.loadUserInfo: true`：授权码换 token 后 oidc-client-ts 会继续请求 `/connect/userinfo`，补全头像、姓名、租户等 claims，供个人中心展示。

### 路由拦截器

`src/interceptors/auth.ts` 在 `createApp()` 启动时通过 `setupAuthInterceptors()` 只注册一次 `uni.addInterceptor('navigateTo', ...)` 与 `uni.addInterceptor('redirectTo', ...)`。白名单常量 `AUTH_ROUTE_WHITELIST` 包含：

- `/pages/index/index`
- `/pages/todo/index`
- `/pages/message/index`
- `/pages/mine/index`
- `/pages/login/index`（登录页自身，避免未登录时重定向循环）

路径先去掉 query / hash 并补全前导 `/`，再与白名单精确匹配。白名单路由直接放行；非白名单路由会 `await restoreSession()` 校验 OAuth 会话，已登录放行，未登录时把本次导航的 `url` 改写为登录页。uni-app 的异步 `invoke` 返回 `false` 无法可靠取消导航，因此通过改写目标地址自动跳到登录页。`switchTab` / `reLaunch` 不在拦截范围内；四个 tabBar 页面均已加入白名单。

### 个人中心用户卡片

`src/pages/mine/index.vue` 顶部卡片绑定 `oauth.user$` / `oauth.isAuthenticated$` 与 `AbpStorage` 恢复的会话：

| 状态   | 左侧头像                                                                                                | 中间（flex col）                                                                                            | 右侧                  |
| ------ | ------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------- | --------------------- |
| 已登录 | `profile.picture`（兼容 `avatar` / `avatarUrl` / `avatar_url`），缺省或图片加载失败显示默认 `user` 图标 | 第一行 `name`（兼容 `given_name`），缺失回落 username；第二行 `租户名 / username`，host 用户只显示 username | 向右箭头 + `个人中心` |
| 游客   | 默认 `user` 图标                                                                                        | `游客`                                                                                                      | 向右箭头 + `去登录`   |

username 依次读取 `preferred_username` / `unique_name` / `username`。租户名依次读取 `tenant_name` / `tenantname` / `tenantName` claim；如果只有 `tenantid` 而没有租户名，会调用 `AbpTenantService.findTenantById` 补全，查询失败时仍展示用户名。游客点击卡片通过 `uni.navigateTo` 进入登录页；已登录卡片不触发导航。

`src/hooks/useAuth.ts` 导出 `useAuth()` 组合式函数，集中封装 OAuth 服务解析、会话恢复（`restoreSession()`）、`login()`、回调换取登录态（`completeLogin()`）、`goToHome()`、`goToLogin()`、OAuth 回调地址暂存与 `clearOAuthQueryFromUrl()`，并返回响应式的 `user` / `isAuthenticated`。`App.vue` 在 setup 中调用 `useAuth()`，`onLaunch` 先处理回调地址，否则调用 `void restoreSession()` 预热 `AbpStorage` 会话；拦截器在 `invoke` 内调用 `useAuth().restoreSession()`。首页不包含登录守卫；已登录时访问登录页仍会直接进入工作台。刷新页面后会从 `AbpStorage` 恢复 OAuth 会话。会话有效时，首页的网络请求演示会通过 `ABP_HTTP` 访问 `GET /api/abp/application-configuration`，并展示后端返回的 `isAuthenticated`、`userName`、`email`。

`.env` 默认联调配置：

```dotenv
VITE_API_DEFAULT_URL=http://localhost:30000
VITE_OAUTH_ISSUER=http://localhost:30000
VITE_OAUTH_CLIENT_ID=vue-oauth-client
VITE_OAUTH_REDIRECT_URI=http://localhost:5173/
VITE_OAUTH_POST_LOGOUT_REDIRECT_URI=http://localhost:5173/
VITE_OAUTH_SCOPE=openid profile email phone roles address offline_access lingyun-abp-application
VITE_OAUTH_RESPONSE_TYPE=code
```

`vue-oauth-client` 是公共客户端，使用 PKCE（S256），前端不保存 client secret。若更换前端域名或端口，需要同时更新 `.env` 的回调地址与后端白名单。路由拦截器与登录页在三端均可编译；浏览器式授权跳转仍需要 `window`、fetch 与 Web Crypto，当前面向 H5 / WebView，App 原生与微信小程序的自定义 navigator 需另行实现。

## 命令

| 命令                                     | 作用                                                                   |
| ---------------------------------------- | ---------------------------------------------------------------------- |
| `pnpm dev`                               | 等同于 `pnpm dev:h5`                                                   |
| `pnpm dev:h5`                            | 同时启动 `tsc -b packages --watch` 与 uni H5 开发服务器（带 Vite HMR） |
| `pnpm build:h5`                          | H5 生产构建，输出 `dist/h5`                                            |
| `pnpm dev:app`                           | App 开发模式监听编译，输出 `dist/app`                                  |
| `pnpm build:app`                         | App 发行资源构建，输出 `dist/app`                                      |
| `pnpm dev:mp` / `pnpm dev:mp-weixin`     | 微信小程序开发模式监听编译，输出 `dist/mp-weixin`                      |
| `pnpm build:mp` / `pnpm build:mp-weixin` | 微信小程序生产构建，输出 `dist/mp-weixin`                              |
| `pnpm build`                             | 顺序执行 H5、App、微信小程序生产构建                                   |
| `pnpm build:packages`                    | 编译全部 pack（core、oauth）                                           |
| `pnpm dev:packages`                      | 只监听 pack 的 TypeScript 编译                                         |
| `pnpm typecheck`                         | 构建 packages + `vue-tsc` 检查根应用 + `tsc` 检查测试                  |
| `pnpm test`                              | 构建 packages 后执行 `vitest run`                                      |
| `pnpm test:oauth:integration`            | 对着已启动的 oidc-mock-server 执行真实 OAuth 授权码 + PKCE 集成测试    |
| `pnpm test:watch`                        | 监听模式运行 Vitest                                                    |
| `pnpm lint` / `pnpm lint:fix`            | Oxlint 检查 / 自动修复（warning 也视为失败）                           |
| `pnpm format` / `pnpm format:check`      | Oxfmt 写入 / 只检查格式                                                |
| `pnpm check`                             | `format:check` → `lint` → `typecheck` → `test` → 三端构建              |

`dev:*` 写入的 App 和小程序产物是未压缩、带 sourcemap 的开发版本；H5 dev 在内存中编译，不生成静态目录。

## 三端运行

### H5

`pnpm dev:h5` 提供浏览器开发服务与 Vite HMR。生产文件位于 `dist/h5`，默认使用 hash 路由（`manifest.config.ts` 的 `h5.router`），可直接部署到任意静态服务器。

### App

```powershell
pnpm dev:app
# 发行资源
pnpm build:app
```

CLI 生成的是 App 资源，不直接安装到手机。用 HBuilderX 打开项目根目录 `apps/ux` 进行真机 / 模拟器运行，或将 `dist/app` 作为本地目录导入 HBuilderX 后运行、云打包。`dev:app` 会持续更新 `dist/app`。

`manifest.config.ts` 中的 `appid` 为占位值 `__UNI__6F3A9C2`；正式发行前替换为 DCloud 开发者中心的 AppID，并补齐签名、权限、原生 SDK 配置。

### 微信小程序（MP）

```powershell
pnpm dev:mp
# 或 pnpm build:mp-weixin
```

在微信开发者工具中导入 `dist/mp-weixin`。`manifest.config.ts` 的 `mp-weixin.appid` 留空时开发工具使用 `touristappid`；联调与发布前填写自己的小程序 AppID，并在公众平台配置 request 合法域名。App 与小程序没有浏览器式 HMR，但 `dev:*` 的 tsc watch 与 uni watch 会持续重建，开发者工具 / HBuilderX 随即可用新产物运行。

## 底部导航（TabBar）

`src/tabbar/config.ts` 定义统一的 `abpTabBar`，由 `pages.config.ts` 交给 uni-app 生成原生 `tabBar`，H5、App、微信小程序共用：

| 顺序 | 文案 | 页面路径              | 图标（未选中 / 选中）                |
| ---- | ---- | --------------------- | ------------------------------------ |
| 1    | 首页 | `pages/index/index`   | `home.png` / `home-active.png`       |
| 2    | 待办 | `pages/todo/index`    | `todo.png` / `todo-active.png`       |
| 3    | 消息 | `pages/message/index` | `message.png` / `message-active.png` |
| 4    | 我的 | `pages/mine/index`    | `mine.png` / `mine-active.png`       |

- 图标为 `src/static/tabbar/` 下的 81×81 PNG，未选中 `#7d877f`、选中 `#146c5b`，与 Wot 主题松石绿一致；
- tabBar 背景 `#fffdf9`、选中文字 `#146c5b`、未选中文字 `#7d877f`，使用原生 tabBar 而非页面内模拟组件；
- 登录页不是 tabBar 页面；四个 tabBar 页面都在路由白名单内，游客可以直接访问，个人中心顶部卡片根据登录状态展示“游客 / 去登录”或用户资料与“个人中心”；
- **首页**保留 DI / Alova / Wot UI 演示；**待办**支持分段筛选、勾选切换完成状态、进度统计与重置；**消息**支持未读筛选、单条已读、全部已读与重置；**我的**展示运行栈与当前环境，并可环境自检、清除 `abpSession`；
- 三个业务页共用 `src/components/AbpTabPage.vue` 的页面骨架，保持与首页相同的暖色背景、品牌头部与卡片风格；
- 已在 H5 实测四个 tab 依次显示「首页 / 待办 / 消息 / 我的」，点击切换后路由与选中状态正确，待办完成进度与消息已读交互生效；App / 小程序产物中的 `tabBar.list` 及静态图标已核验。

## 目录

```text
apps/ux/
├─ src/                               # uni-app 宿主应用
│  ├─ kernel.ts                       # 组合根：setupAbpKernel() 初始化 core + oauth 容器
│  ├─ main.ts                         # createSSRApp，挂载到 uni 运行时，注入 container
│  ├─ hooks/
│  │  └─ useAuth.ts                   # useAuth()：OAuth 会话恢复、登录、回调与页面跳转
│  ├─ interceptors/
│  │  ├─ auth.ts                      # navigateTo / redirectTo 身份校验与路由白名单
│  │  └─ index.ts                     # 拦截器导出
│  ├─ App.vue                         # Wot 主题变量、全局页面样式、onLaunch 处理 OAuth 回调
│  ├─ App.ku.vue                      # @uni-ku/root：全局状态条 + KuRootView
│  ├─ components/AbpGlobalStatus.vue   # 用 UnoCSS 原子类实现的全局常驻组件
│  ├─ components/AbpTabPage.vue        # 待办 / 消息 / 我的 共用的页面骨架
│  ├─ pages/index/index.vue           # DI / Alova / Wot UI 演示页
│  ├─ pages/login/index.vue           # SSO 登录页（普通页面，由“去登录”进入）
│  ├─ pages/todo/index.vue            # 待办：筛选、完成状态、进度统计
│  ├─ pages/message/index.vue         # 消息：未读筛选、单条 / 全部已读
│  ├─ pages/mine/index.vue            # 我的：用户资料卡、运行栈、环境自检、会话清理
│  ├─ static/abp-icons/mark.svg        # UnoCSS 本地 abp-icons 图标集
│  ├─ static/tabbar/*.png             # 4 组原生 tabBar 图标（普通 / 选中）
│  ├─ tabbar/config.ts                # tabBar 文案、颜色、路径与图标配置
│  ├─ types/                          # 插件生成的组件 / 自动导入 / 页面类型（已忽略）
│  ├─ env.d.ts / uni.scss
│  ├─ manifest.json                   # UniManifest 生成（已忽略）
│  └─ pages.json                      # UniPages 生成（已忽略）
├─ packages/
│  ├─ tsconfig.json                   # solution references：core → oauth
│  ├─ core/                           # @abp/core
│  │  ├─ package.json / tsconfig.json / README.md
│  │  ├─ dist/                        # tsc 构建产物（已忽略）
│  │  └─ src/
│  │     ├─ public-api.ts             # 包唯一出口
│  │     └─ lib/
│  │        ├─ app/                   # createAbpApp、TsyringeInjector
│  │        ├─ providers/             # defineAbpModule、provideAbpCore、provider 注册
│  │        ├─ clients/               # ABP application-configuration / localization / tenant 客户端
│  │        ├─ models/                # 配置、会话、权限、HTTP、环境、模块等公共类型
│  │        ├─ tokens/                # 每个 Token 独立文件，index 统一导出
│  │        ├─ services/              # 17 个核心服务（环境 / 配置 / 权限 / 会话 / 本地化 / 时间 / HTTP 等）
│  │        ├─ interceptors/          # ABP WrapResult / RemoteServiceErrorResponse 处理
│  │        ├─ validators/            # 与 UI 框架无关的 AbpValidators
│  │        └─ utils/                 # 响应式存储、合并、字符串、本地化、生成器、URL 等
│  └─ oauth/                          # @abp/oauth（独立 OAuth / OIDC pack）
│     ├─ package.json / tsconfig.json / README.md
│     ├─ dist/                        # tsc 构建产物（已忽略）
│     └─ src/
│        ├─ public-api.ts             # 包唯一出口，并重导出 oidc-client-ts 常用类型
│        └─ lib/
│           ├─ models/                # AbpOAuthOptions / AbpOAuthState / settings
│           ├─ tokens/                # ABP_OAUTH* 与 UserManager / store Token
│           ├─ providers/             # provideAbpOAuth
│           ├─ services/              # AbpOAuthService、AbpOAuthStorage（StateStore → AbpStorage）
│           ├─ interceptors/          # AbpOAuthHttpInterceptor（Bearer）
│           └─ utils/                 # environment.oAuthConfig → UserManagerSettings
├─ scripts/
│  ├─ ensure-uni-config.mjs
│  └─ seeds/{manifest,pages}.json
├─ docs/preview-login-*.png           # SSO 登录页运行截图
├─ docs/preview-mine-*.png            # 游客 / 已登录个人中心截图
├─ docs/preview-h5-*.png              # 工作台首页运行截图
├─ pages.config.ts / manifest.config.ts
├─ uno.config.ts / wot-ui-resolver.ts
├─ vite.config.ts / vitest.config.ts
├─ oxlint.config.ts / oxfmt.config.ts
├─ tsconfig.json / tsconfig.base.json / tsconfig.test.json
├─ pnpm-workspace.yaml / pnpm-lock.yaml
└─ package.json
```

`src/manifest.json`、`src/pages.json`、`src/types/*.d.ts` 与 `packages/*/dist` 都是生成物，不纳入版本管理，也不应手工编辑。

## core 的公共 API

完整参考见 [packages/core/README.md](./packages/core/README.md)。核心用法：

### 已移植的非 Web 能力

| 领域           | 能力（Token / 入口）                                                                                           |
| -------------- | -------------------------------------------------------------------------------------------------------------- |
| 模块与依赖注入 | `createAbpApp`、`defineAbpModule`、`provideAbpCore`、`AbpModule`、声明式 providers、`AbpInjector`              |
| 环境与配置     | `AbpEnvironmentService`、`AbpConfigStateService`、`readEnvironment`、`refreshAppState`、`refreshLocalization`  |
| 身份与租户     | `AbpSessionStateService`、`AbpPermissionService`、`AbpMultiTenancyService`、租户 API 客户端                    |
| 本地化         | `AbpLocalizationService`、`baseResources` 继承、UI 文本覆盖、插值、语言切换                                    |
| HTTP 与错误    | `AlovaHttpService`、`AbpHttpErrorReporterService`、请求 / 响应钩子、ABP WrapResult / RemoteServiceError 拦截器 |
| 时间与网络     | `AbpTimeService`（Luxon）、`AbpTimezoneService`、`AbpInternetConnectionService`（uni 网络事件）                |
| 编码与工具     | `AbpHtmlEncodingService`、`AbpValidators`、`deepMerge`、`deepEqual`、`interpolate`、`uuid` 等                  |

Angular / Web 专属的 components、directives、pipes、guards、路由、DOM、SSR、OAuth 浏览器跳转、localStorage / Cookie、Angular HttpClient 拦截器等没有照搬；HTTP 由 Alova 承担，响应式 `$` getter 返回 Vue `ComputedRef`，详细映射见 core README 的“移植范围”。

### 组合根

```ts
// src/kernel.ts
import { createAbpApp, provideAbpCore, readEnvironment } from '@abp/core'

export function setupAbpKernel(): void {
  createAbpApp(
    provideAbpCore({
      environment: readEnvironment(),
    }),
  )
}
```

`main.ts` 的 `createApp()` 会先调用 `setupAbpKernel()`；`createAbpApp()` 初始化 core 的全局 `container`。页面直接从 `@abp/core` 导入 `container` 并通过 `container.resolve()` 解析 Token。

```ts
// 页面或其他模块
import { ABP_ENVIRONMENT, ABP_HTTP, container } from '@abp/core'

const environment = container.resolve(ABP_ENVIRONMENT)
const http = container.resolve(ABP_HTTP)
const todo = await http.get<{ id: number; title: string }>('/todos/1')
```

### 自定义模块

```ts
import { createToken, defineAbpModule, injectable, type AbpProvider } from '@abp/core'

export const GREETING = createToken<GreetingService>('feature.greeting')

@injectable()
class GreetingService {
  greeting(name: string): string {
    return `Hello, ${name}`
  }
}

const providers: readonly AbpProvider[] = [
  { provide: GREETING, useClass: GreetingService },
  { provide: 'FEATURE_NAME', useValue: 'greeting' },
]

export const greetingModule = defineAbpModule({
  name: 'feature:greeting',
  providers,
})
```

把 `greetingModule` 传给 `createAbpApp()` 后，服务由 tsyringe 解析；同一个 Token 在后续模块中被再次提供时，后者覆盖前者。

### 内置 Token

| Token                     | 解析结果                                                    |
| ------------------------- | ----------------------------------------------------------- |
| `ABP_INJECTOR`            | 当前 `AbpInjector`（`resolve` / `has`）                     |
| `ABP_CORE_OPTIONS`        | 传给 `provideAbpCore()` 的 `AbpCoreOptions`                 |
| `ABP_CLOCK`               | `SystemClock`                                               |
| `ABP_STORAGE`             | `UniStorageService`                                         |
| `ABP_ENVIRONMENT`         | `AbpEnvironmentService`                                     |
| `ABP_SESSION_STATE`       | `AbpSessionStateService`                                    |
| `ABP_CONFIG_STATE`        | `AbpConfigStateService`                                     |
| `ABP_PERMISSION`          | `AbpPermissionService`                                      |
| `ABP_LOCALIZATION`        | `AbpLocalizationService`                                    |
| `ABP_MULTI_TENANCY`       | `AbpMultiTenancyService`                                    |
| `ABP_TIMEZONE`            | `AbpTimezoneService`                                        |
| `ABP_TIME`                | `AbpTimeService`                                            |
| `ABP_INTERNET_CONNECTION` | `AbpInternetConnectionService`                              |
| `ABP_HTML_ENCODING`       | `AbpHtmlEncodingService`                                    |
| `ABP_HTTP_ERROR_REPORTER` | `AbpHttpErrorReporterService`                               |
| `ABP_HTTP`                | `AlovaHttpService`                                          |
| `ABP_HTTP_INTERCEPTORS`   | `HTTP` 响应 / 请求钩子的多绑定数组（默认先注册 ABP 拦截器） |

根入口同时导出常用 tsyringe API（`container`、`injectable`、`inject`、`injectAll`、`singleton`、`Lifecycle` 等）与 `InjectionToken` 类型。

## OAuth / OIDC（独立 `@abp/oauth` pack）

OAuth 不在 core 内：`packages/oauth` 是第二个独立 pack（`@abp/oauth`，版本 `0.1.0`），依赖 `@abp/core` 与 `oidc-client-ts` 3.5.0。完整 API、配置项与安全说明见 [packages/oauth/README.md](./packages/oauth/README.md)。

- `provideAbpOAuth(options?)` 注册 `@abp/oauth` 模块；`createAbpApp(provideAbpCore(...), provideAbpOAuth(...))` 组合两个模块；
- `ABP_OAUTH`（`AbpOAuthService`）封装 `UserManager`，提供 `login()`、`logout()`、`handleLoginCallback()`、`handleLogoutCallback()`、`refreshToken()`、`initialize()`、`getAccessToken()` 等方法，以及 `user$` / `isAuthenticated$` / `accessToken$` / `expiresAt$` / `state$` 响应式快照；
- `ABP_OAUTH_USER_MANAGER` 暴露原始 `UserManager`，可使用 oidc-client-ts 的完整 API 与 events；
- `AbpOAuthHttpInterceptor` 默认为 `ABP_HTTP` 请求附加 Bearer access token，已有 `Authorization` 时不覆盖；设置 `attachAccessToken: false` 可关闭。

### Storage：oidc-client-ts 的 userStore / stateStore 落到 AbpStorage

`AbpOAuthStorage` 直接实现 oidc-client-ts 的 `StateStore`（`get` / `set` / `remove` / `getAllKeys`），所有读写只调用 `AbpStorage`，不使用浏览器 `localStorage` / `sessionStorage`：

| UserManager 设置 | Token                   | 默认 key 前缀      | 保存内容                                                 |
| ---------------- | ----------------------- | ------------------ | -------------------------------------------------------- |
| `userStore`      | `ABP_OAUTH_USER_STORE`  | `abp.oauth.user.`  | User 序列化字符串（access / refresh / id token、claims） |
| `stateStore`     | `ABP_OAUTH_STATE_STORE` | `abp.oauth.state.` | state、nonce、PKCE verifier 等授权交互状态               |

默认 `AbpStorage` 是 `UniStorageService`，因此 H5 / App / 微信小程序都使用 uni 同步存储；需要加密时可用自己的模块重新提供 `ABP_STORAGE`。`AbpOAuthStorage` 内部用 `@inject(ABP_STORAGE)` 与 `@inject(ABP_OAUTH_OPTIONS)` 获取依赖；`provideAbpOAuth()` 用 `useClass` 注册 `AbpOAuthUserStorage` / `AbpOAuthStateStorage`，调用方不能通过 `settings` 绕过 `AbpStorage`；前缀可用 `userStorePrefix` / `stateStorePrefix` 调整。

### 配置与启用

`readEnvironment()` 新增读取 `VITE_OAUTH_CLIENT_ID`、`VITE_OAUTH_REDIRECT_URI`、`VITE_OAUTH_POST_LOGOUT_REDIRECT_URI`、`VITE_OAUTH_SCOPE`、`VITE_OAUTH_RESPONSE_TYPE`（与原有 `VITE_OAUTH_ISSUER` 一起进入 `environment.oAuthConfig`）。宿主 `src/kernel.ts` 已组合 `provideAbpCore(...)` 与 `provideAbpOAuth(...)`，其中 OAuth 通过 `settings.loadUserInfo: true` 在回调后加载 `/connect/userinfo`；仓库 `.env` 默认指向本地后端 `http://localhost:30000` 和公共客户端 `vue-oauth-client`，回调为 `http://localhost:5173/`。接入其他 IdP 时替换这些变量即可。缺少必填 OIDC 设置时，解析 OAuth / HTTP 服务会抛出 `[abp.oauth] Missing required OIDC settings`。

`provideAbpOAuth({ settings })` 的 `settings` 会覆盖/补全 `environment.oAuthConfig` 的映射（ABP camelCase 字段和 oidc-client-ts snake_case 字段都支持），最终交给 `UserManager`。`authority` 会自动补末尾 `/`；缺少 `authority`、`client_id` 或 `redirect_uri` 时在解析 OAuth 服务时抛出 `[abp.oauth] Missing required OIDC settings`。

```ts
import { container, createAbpApp, provideAbpCore, readEnvironment } from '@abp/core'
import { ABP_OAUTH, provideAbpOAuth } from '@abp/oauth'

const environment = readEnvironment()
createAbpApp(
  provideAbpCore({ environment }),
  provideAbpOAuth({
    settings: {
      authority: 'https://idp.example.com',
      client_id: 'ABP_App',
      redirect_uri: 'https://app.example.com/oauth/callback',
      scope: 'openid profile offline_access',
      response_type: 'code',
    },
  }),
)

const oauth = container.resolve(ABP_OAUTH)
await oauth.initialize()
await oauth.login()
```

浏览器 redirect / popup / 静默 iframe 沿用 oidc-client-ts，需要 `window`、fetch 与 Web Crypto，当前面向 H5 / WebView；App 原生与微信小程序的授权导航需另外提供自定义 navigator（本包未实现）。Storage 适配层本身不依赖 `window`。默认 `UniStorageService` 不是加密存储，生产环境应评估 token 落盘风险或替换 `ABP_STORAGE`。

## 工程配置说明

### tsconfig

- `tsconfig.json`（宿主）：采用 `Bundler` 解析、`@/*` / `@img/*` 别名、uni 类型与 `@uni-helper/uni-types/volar-plugin`，并通过 `types` 引入 Wot 官方的 `@wot-ui/ui/global`（所有 `wd-*` 组件的 props / events / slots 类型均可推导）；同时检查 Vite / UnoCSS / uni 配置文件，排除 `packages`。
- `tsconfig.base.json`（pack 编译基础）：`strict`、声明文件与 sourcemap、`experimentalDecorators` 与 `emitDecoratorMetadata`，供 tsyringe 读取构造函数元数据。
- `packages/tsconfig.json`：project references 列表（`./core` → `./oauth`）；`packages/core/tsconfig.json` 与 `packages/oauth/tsconfig.json` 分别输出到各自的 `dist`，入口均为 `src/public-api.ts`。
- `tsconfig.test.json`：继承根配置并加入 Vitest 类型，检查 `packages/*/src/**/*.spec.ts`。

### Vite 与 uni 插件

`vite.config.ts` 的注册顺序：

1. `UniManifest()`：从 `manifest.config.ts` 生成 `src/manifest.json`；
2. `UniComponents({ resolvers: [WotResolver()] })`：解析 Wot 组件并生成本地组件的 `src/types/components.d.ts`；`WotResolver` 显式返回 Wot SFC 的默认导出（`name: 'default'`），避免类型声明生成不存在的具名导出；
3. `UniPages()`：扫描 `src/pages`，结合 `pages.config.ts` 生成 `src/pages.json` 与页面类型；
4. `UniOptimization({ enable: isMpWeixin })`：微信小程序分包优化；
5. `UniKuRoot({ excludePages: [...] })`：注入 `src/App.ku.vue`；
6. `Uni()`：`@uni-helper/plugin-uni` 的 ESM 入口；
7. `UnoCSS()`；
8. `AutoImport({ imports: ['vue', 'uni-app'], vueTemplate: true })`。

`pages.config.ts` 同时配置 Wot 的 `^wd-(.*)` easycom 规则，保障非 Vite / HBuilderX 场景的组件解析。`wot-ui-resolver.ts` 接受 `wd-button` 与 `WdButton` 两种写法。Wot 组件类型由 `@wot-ui/ui/global` 提供，`vue-tsc` 会校验模板中的组件属性；例如给 `wd-button` 传入非法 `type` 会直接报类型错误。

### HMR 与子包监听

```text
packages/core/src/lib/*.ts ──tsc -b packages --watch──> packages/core/dist/lib/*.js
                                                        │
src/**/*.vue ──Vite Vue HMR───────────────────────┐    │
                                                  ▼    ▼
                                     H5 Vite dev server
```

- `vite.config.ts` 扫描 `packages/*/package.json`，把所有 `@abp/*` 包映射到 `packages/<name>/dist/public-api.js`，并把它们放入 `optimizeDeps.exclude`，避免旧预构建缓存遮蔽新导出；
- `dev:h5` / `dev:app` / `dev:mp-weixin` 通过 `concurrently -k` 并行执行 `pnpm dev:packages` 与 uni 监听编译；任一进程失败会结束另一进程；
- `server.watch.ignored` 仅忽略 `.tmp` 与 coverage，**不能忽略 `packages/*/dist`**，否则 H5 看不到子包更新；
- tsyringe 同时提供 CJS 与 ESM，Vite 和 Vitest 都把它别名到 `dist/esm2015/index.js` 并加入 dedupe，保证 `@injectable()` 元数据与容器读取的是同一份记录；`@alova/adapter-uniapp` 同样指向其 ESM 构建；
- 已用真实无头浏览器验证：修改 `src/pages/index/index.vue` 后 Vite 输出 `hmr update /src/pages/index/index.vue`，页面文本更新且窗口探针保留（不是整页刷新）；修改 `SystemClock.now()` 后 tsc 重新输出 `packages/core/dist/lib/services/system-clock.service.js`，Vite 自动整页刷新使新实现生效，随后恢复源码；
- 依赖装饰器元数据的服务（`@injectable()` / `@inject()`）应放在 `packages/*` 中由 tsc 编译，不建议直接放进宿主 `src` 交给 esbuild 转译。

### UnoCSS 与 `App.ku.vue`

- `uno.config.ts`：`presetUni`、`presetIcons` + `FileSystemIconLoader('./src/static/abp-icons')`、`presetLegacyCompat`、directive / variant group transformer、品牌色（`brand` / `ink` / `muted` / `card` / `paper` / `line` / `gold`）与安全区工具类；
- 图标集合名为 `abp-icons`，`mark.svg` 对应类名 `i-abp-icons-mark`（列入 safelist，避免动态使用时被摇掉）；
- `AbpGlobalStatus.vue` 全部由 UnoCSS 原子类构建，放在 `App.ku.vue` 的 `KuRootView` 之前，因此跨页面常驻但处于正常文档流，不遮挡按钮和内容；
- Wot UI 通过 `App.vue` 中的 `--wot-primary-*` CSS 变量统一改为松石绿色阶，按钮、Tag、Toast 自动继承。
- 页面层遵循 **Wot UI 优先、UnoCSS 负责布局与修饰**：首页使用 Button / Card / Cell / CellGroup / Grid / GridItem / Icon / Empty / NoticeBar / Tag / Toast；待办使用 Card / Checkbox / Progress / Segmented / Tag / Empty / Button；消息使用 Avatar / Badge / Card / Segmented / Tag / Empty / Button；我的使用 Avatar / Grid / GridItem / Cell / CellGroup / Tag / Button；
- 四个页面、`AbpTabPage.vue` 与 `AbpGlobalStatus.vue` 均不再包含 `<style>` 块，全部用 UnoCSS 原子类表达间距、排版、颜色、圆角与响应式布局；组件库自带样式负责交互细节。

### Oxlint 与 Oxfmt

- Oxlint 开启 `correctness: error`、`suspicious: warn`、`typeAware: true`、`denyWarnings: true`；`oxlint-tsgolint` 负责类型感知规则；忽略生成物、构建目录、依赖与 `.tmp`；
- 对 `AbpStorage.read<T>()` 这类仅用于调用方指定值的泛型 API，关闭了 `typescript/no-unnecessary-type-parameters`，避免误报；
- Oxfmt：单引号、无分号、2 空格、换行 LF、尾逗号 all、行宽 100；JSON 使用双引号、无尾逗号；不格式化生成物与静态资源。

## 环境变量

| 文件        | 使用时机                        | 说明                                                                                                                                            |
| ----------- | ------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------- |
| `.env`      | 所有模式                        | 共享的 `VITE_*` 默认值：应用名 `ABP`；API 与 OAuth issuer 为 `http://localhost:30000`；客户端 `vue-oauth-client`；回调 `http://localhost:5173/` |
| `.env.dev`  | `pnpm dev:*`（`--mode dev`）    | `VITE_APP_PRODUCTION=false`                                                                                                                     |
| `.env.prod` | `pnpm build:*`（`--mode prod`） | `VITE_APP_PRODUCTION=true`                                                                                                                      |

只有 `VITE_` 前缀变量会进入客户端。`.env.local` / `.env.*.local` 可用于本地覆盖，已被忽略。`readEnvironment()` 的字段映射与解析规则见 core README。

## 验证

```powershell
pnpm format:check
pnpm lint
pnpm typecheck
pnpm test
pnpm build
# 或一次执行
pnpm check
```

当前 `pnpm check` 的实际验证结果：

- Oxfmt 格式检查通过；
- Oxlint 0 warning / 0 error（143 个受检文件，223 条规则）；
- `vue-tsc` 与测试 `tsc` 类型检查通过；
- Vitest：28 个测试文件、105 个用例全部通过；其中 `@abp/oauth` 的 21 个用例覆盖 AbpStorage `StateStore` 注入 / 前缀隔离、配置映射、UserManager 委托与响应式状态、Bearer 拦截器、模块注册与依赖关系；
- H5、App、微信小程序生产构建均成功；
- 三端 `pages.json` 均以 `pages/index/index` 为 home，`pages/login/index` 注册为普通页面；
- H5 无头浏览器验证：游客打开根路径直接进入首页，四个 tabBar 页面均可访问；个人中心顶部显示默认头像图标、`游客` 与向右箭头 + `去登录`；点击后通过 `uni.navigateTo` 进入登录页；
- `uni.navigateTo` / `uni.redirectTo` 的未登录探针（目标为非白名单的 `/pages/guard-probe/index`）均被改写到登录页；登录后同一探针不再跳转登录页（该探针页面不存在，底层返回 `page ... is not found`，符合预期）；
- 本地后端（`http://localhost:30000`，`vue-oauth-client`）实际联调：点击“使用 SSO 登录”跳到认证中心 `/Account/Login`，授权请求包含 `redirect_uri=http://localhost:5173/`、`response_type=code` 与 `code_challenge_method=S256`；登录后回调换取 token 并进入首页，刷新后会话仍从 `AbpStorage` 恢复；浏览器控制台无报错；
- 已登录的个人中心显示用户名 `test1`（无 `name` 时回落 username）、第二行 `test1`、默认头像与“个人中心”；注入 `picture` 与 `tenantid` 后卡片渲染出头像图片并补全租户名 `tenant-a / test1`，恢复后回退默认头像；390px 视口横向溢出为 0；
- 登录后的首页通过 `ABP_HTTP`（Bearer 拦截器）调用 `GET /api/abp/application-configuration`，返回并展示了 `isAuthenticated=true` 与当前用户资料；登录页、工作台与游客 / 已登录个人中心截图已更新到 `docs/`；
- `pnpm test:oauth:integration` 仍需先启动外部 `oidc-mock-server`，默认 `pnpm check` 只执行 28 个单元测试文件。

## 已知边界

- 当前包含 `@abp/core` 与独立 `@abp/oauth` 两个 pack；OAuth 聚焦 oidc-client-ts 在 H5 / WebView 的授权码（PKCE）与 token 管理。宿主提供 SSO 登录页、个人中心用户卡片与 `navigateTo` / `redirectTo` 路由拦截器；包级 AuthGuard、PipeToLogin、SSO impersonation 及 App 原生 / 微信小程序的自定义 navigator 尚未移植；当前仅实现 SSO 登录，暂未提供退出登录与其他登录方式；
- Angular / Web 专属能力（组件、指令、管道、路由、DOM、SSR 等）按边界未移植，完整清单见 core README；
- `@abp/core` 与 `@abp/oauth` 暂时是 `private: true`；要发布到 npm 时需确认 scope、补充/调整 `repository` 与 `publishConfig` 后再移除 private；
- 默认 `UniStorageService`（`AbpStorage`）不是加密存储，OAuth token 会以字符串保存在 uni 同步存储中；生产环境应替换为安全存储并验证多用户共享设备场景；
- App / 小程序没有浏览器式 HMR，依赖 CLI watch 重建；
- `manifest.config.ts` 内的 AppID、API 域名是占位 / 演示值，正式发布前必须替换。
