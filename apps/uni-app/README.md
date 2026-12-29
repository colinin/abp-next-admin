# ABP

`ABP` 是一个按 **pack 化风格**组织的 uni-app monorepo：根目录是 H5 / App / 微信小程序共用的应用宿主，`packages/*` 是独立编译的包，当前包含 `packages/account`（`@abp/account`）、`packages/components`（`@abp/components`）、`packages/core`（`@abp/core`）、`packages/oauth`（`@abp/oauth`）、`packages/platform`（`@abp/platform`）、`packages/notifications`（`@abp/notifications`）、`packages/setting-management`（`@abp/setting-management`）、`packages/theme`（`@abp/theme`）与 `packages/i18n`（`@abp/i18n`）。宿主提供基于 OIDC Authorization Code + PKCE 的 SSO 登录页、路由守卫与 Wot UI 主题系统。

![Wot UI SSO 登录页浅色主题](./docs/preview-login-light.png)

登录页深色主题见 [docs/preview-login-dark.png](./docs/preview-login-dark.png)。个人中心采用类似微信的 Cell 列表布局：[游客浅色](./docs/preview-mine-light.png)、[游客深色](./docs/preview-mine-dark.png)、[已登录浅色](./docs/preview-mine-auth-light.png)、[已登录深色](./docs/preview-mine-auth-dark.png)。[首页路径视图](./docs/preview-path-home.png)展示了精简后的 tabBar 页面。设置页包含主题、语言与时区三个 Wot picker；主题使用“浅色 / 深色 / 跟随系统”三项：[浅色设置页](./docs/preview-settings-light.png)、[主题选择器](./docs/preview-settings-picker.png)、[切换确认弹窗](./docs/preview-settings-confirm.png)、[深色设置页](./docs/preview-settings-dark.png)、[跟随系统](./docs/preview-settings-system.png)。

## 品牌图标

<p align="center"><img src="./src/static/brand/abp-icon.png" width="128" alt="ABP 品牌图标" /></p>

ABP 图标以 LINGYUN ABP 的首字母 **L** 为主体：暖白色圆角笔画位于深松绿渐变圆角底上，右上方的蓝色菱形模块呼应 ABP 的模块化架构与 Wot 主色。图标为透明圆角方形，可同时用于浅色与深色页面。

- 矢量源：`src/static/brand/abp-icon.svg`
- 512px 透明位图：`src/static/brand/abp-icon.png`
- 宿主复用组件：`src/components/AbpBrandIcon/AbpBrandIcon.vue`，通过 `size` 控制尺寸，例如 `<AbpBrandIcon :size="88" />`；当前已用于 SSO 登录页与关于页。宿主组件按组件名分目录存放，例如 `src/components/AbpUpdatePrompt/AbpUpdatePrompt.vue`。

## 工程约定

### 包组织风格

| 约定                                                                                                                                   | 在本工程中的落地                                                                                                                                                                                                                                                                                                             |
| -------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 根工作区以 `packages/*` 组织独立包                                                                                                     | `pnpm-workspace.yaml` 只登记 `packages/*`，根包是 `abp`                                                                                                                                                                                                                                                                      |
| 包使用 `@abp/<capability>` 或 `@abp/ng.<capability>` 命名                                                                              | `@abp/account`、`@abp/components`、`@abp/core`、独立 OAuth 模块 `@abp/oauth`、Platform 模块 `@abp/platform`、Notifications 模块 `@abp/notifications`、设置管理模块 `@abp/setting-management`、主题模块 `@abp/theme` 与国际化模块 `@abp/i18n`                                                                                 |
| 包的 `package.json` 描述完整的 npm 元信息：`name`、`version`、`license`、`repository.directory`、`keywords`、`main` / `types`、`files` | `packages/account`、`packages/components`、`packages/core`、`packages/oauth`、`packages/platform`、`packages/notifications`、`packages/setting-management`、`packages/theme` 与 `packages/i18n` 都使用相同结构，并各自维护 `README.md`                                                                                       |
| 源码以 `src/public-api.ts` 作为唯一出口，实现按职责放在 `src/lib/*`                                                                    | 每个 pack 的 `src/public-api.ts` 重导出自身 `lib/*`，OAuth 通过 `@abp/core` 复用容器与存储                                                                                                                                                                                                                                   |
| 用 provider 工厂函数组合能力，调用方只接触公开 Token 与服务契约                                                                        | `provideAbpCore()`、`provideAbpOAuth()`、`defineAbpModule()`、`createAbpApp()` 组合能力；业务通过 `ABP_*` Token 解析                                                                                                                                                                                                         |
| 每个 pack 单独构建、可独立阅读和测试                                                                                                   | `tsc -b packages` 输出 `packages/account/dist`、`packages/components/dist`、`packages/core/dist`、`packages/oauth/dist`、`packages/platform/dist`、`packages/notifications/dist`、`packages/setting-management/dist`、`packages/theme/dist` 与 `packages/i18n/dist`；单测放在 `src/lib/**/*.spec.ts`；包文档与根文档分开维护 |

当前有九个 pack：`packages/account` 提供账户 HTTP 代理与 account-core 无 DOM 服务，`packages/components` 提供可复用的 Wot UI 组件，`packages/core` 提供基础设施，依赖 core 的 `packages/oauth` 提供 OAuth / OIDC，`packages/platform` 提供 ABP Platform 的 HTTP 代理，`packages/notifications` 提供 ABP Notifications 的 HTTP 代理，`packages/setting-management` 提供设置管理（时区）HTTP 代理，`packages/theme` 提供 Wot 主题变量、系统主题监听、原生主题同步与视口缩放组合式函数，`packages/i18n` 提供 `vue-i18n` 实例注入与 ABP 配置本地化适配。`packages/tsconfig.json` 的 `references` 依次为 `./components`、`./core`、`./oauth`、`./account`、`./setting-management`、`./platform`、`./i18n`、`./theme`、`./notifications`。Vite 的别名扫描会自动发现 `packages/*` 中的新包。

### 工程配置

宿主采用以下配置约定：

- tsconfig 的 `Bundler` 解析、`@/*` 别名、uni 类型与 Volar 插件；
- Oxlint + Oxfmt 代替 ESLint / Prettier；
- uni-helper 插件组合：manifest、components、pages、bundle-optimizer、`@uni-ku/root`；
- UnoCSS 插件、依赖与配置继续保留；当前页面不编写 UnoCSS 类，样式统一使用 Wot 组件；
- `App.ku.vue` 通过 `wd-config-provider` 包裹 `KuRootView`，应用 `@abp/theme` 提供的 light / dark 主题；所有页面统一使用 Wot 的 `wd-navbar` 充当导航栏。

### VS Code 与 Wot UI 类型提示

- 请使用 **Vue - Official**（`Vue.volar`）**3.x**；`.vscode/extensions.json` 已将其列为工作区推荐扩展，并排除旧的 Vetur。
- `tsconfig.json` 的 `compilerOptions.types` 已包含 `@wot-ui/ui/global`，`vue-tsc` 3.4.4 可正常校验 `<wd-button>` 等 Wot 组件的 props、events 与 slots，例如错误的 `wd-button` `type` 会报 `ButtonType` 类型错误。
- 旧版 `Vue.volar` 2.x 在 `vue@3.4` + `typescript@5.8` 下会丢失依赖提供的 `GlobalComponents` 类型（见 [vuejs/language-tools#5324](https://github.com/vuejs/language-tools/issues/5324)），表现为 VS Code 中 Wot 组件 props 推导消失，而命令行 `vue-tsc` 仍正常。将扩展更新到 `Vue.volar` 3.x 并重新加载 VS Code 窗口即可恢复，无需修改业务代码。

**实现说明**：`packages/core` 的 API、模块系统、HTTP 服务、拦截器、测试与根应用页面均为独立编写。

## 技术栈

| 能力       | 选型                                                                        |
| ---------- | --------------------------------------------------------------------------- |
| 跨端框架   | uni-app Vue 3（DCloud 编译器 5.26）                                         |
| 包管理     | pnpm 11 workspace + catalog                                                 |
| 依赖注入   | tsyringe 4.10 + reflect-metadata                                            |
| 网络请求   | alova 3.5.5 + `@alova/adapter-uniapp` 2.0.18                                |
| 时间       | Luxon 3.7.2（`AbpTimeService`）                                             |
| OAuth      | oidc-client-ts 3.5.0（独立 `@abp/oauth` pack，Storage 适配 `AbpStorage`）   |
| UI 组件库  | `@wot-ui/ui` 2.5.1（easycom + Vite 组件解析器）                             |
| 富文本     | markdown-it 14.3.3（Markdown 转 HTML，最终由 Wot `wd-rich-text` 展示）      |
| 原子化 CSS | UnoCSS 66.0.0 插件与依赖保留；当前页面不使用 UnoCSS，样式统一由 Wot UI 承担 |
| 代码质量   | Oxlint 1.90（type-aware）+ oxlint-tsgolint、Oxfmt 0.75、vue-tsc、Vitest 3.2 |
| 构建       | Vite 5.2 + DCloud uni CLI                                                   |

## 快速开始

环境要求：Node.js `^22.22.2 || ^24.15.0 || >=26.0.0`，pnpm >= 11。

```powershell
# 在仓库根目录执行
cd apps/uni-app
pnpm install
pnpm dev:h5
```

安装依赖后，`postinstall` 会执行 `pnpm build:packages`，为生产构建生成各 pack 的 `dist/public-api.js` 与类型声明。开发服务器不依赖这些产物：Vite 在开发模式下通过 alias 直接解析 `packages/*/src/public-api.ts`，编辑子包源码即可触发更新，无需先构建。H5 开发服务器默认监听 `http://localhost:5173/`。

如果当前 worktree 没有 `src/manifest.json` / `src/pages.json`（它们在正常开发中是插件生成物），`scripts/ensure-uni-config.mjs` 会从 `scripts/seeds` 复制最小种子；随后 `UniManifest` 与 `UniPages` 按根目录配置覆盖成完整内容。

本地联调前先启动后端（默认 `http://localhost:30000`），并确认后端的 `App:CorsOrigins` 与 `OpenIddict:Applications:VueOAuthClient:RootUrls` 都包含 `http://localhost:5173`。打开 `http://localhost:5173/` 默认进入首页（无需登录，仅显示当前页路径）；点击底部“我的”进入个人中心，再点击游客资料 Cell 右侧的“去登录”即可进入 SSO 登录页。

## SSO 登录与路由守卫

`src/pages/public/login/index.vue` 是普通页面，只提供一个 **使用 SSO 登录** 入口，不包含用户名密码表单、租户选择或其他登录方式。界面只使用 Wot 组件（`wd-card`、`wd-row`、`wd-text`、`wd-cell-group`、`wd-cell`、`wd-button`、`wd-loading`、`wd-notice-bar`、`wd-gap`），不写页面 CSS 或 UnoCSS。卡片顶部使用 `AbpBrandIcon`、`ABP` 字标与 `LINGYUN ABP · uni-app` 副标题作为品牌区。默认首页是 `pages/home/index/index`，不包含登录守卫；四个 tabBar 页面、设置页与登录页都在白名单内，可以游客访问。

登录链路：

1. 游客从“我的”页顶部用户卡片的“去登录”通过 `uni.navigateTo` 进入白名单内的登录页；
2. 点击“使用 SSO 登录”调用 `AbpOAuthService.login()`，浏览器通过 OIDC Authorization Code + PKCE 跳转到 `http://localhost:30000/connect/authorize`，由后端认证中心完成身份校验；
3. 后端重定向到 `.env` 中的 `VITE_OAUTH_REDIRECT_URI=http://localhost:5173/`；
4. `App.vue` 的 `onLaunch` 暂存回调地址并通过 `uni.reLaunch` 打开登录页；登录页读取参数调用 `handleLoginCallback()` 换取 token，把 User 写入 `AbpStorage`，再由 `completeLogin()` 调用 `AbpConfigStateService.refreshAppState()` 刷新应用配置（包含当前文化的本地化资源），最后通过 `uni.switchTab` 进入首页。

`App.vue` 的 `onLaunch` 启动时解析会话语言、当前配置文化、`uni.getLocale()`，并只调用一次 `AbpConfigStateService.refreshAppState(preferredLanguage)`：服务内部先取 application-configuration，再用首选语言（或后端配置的当前文化）请求一次 application-localization 并合并写入状态。这样刷新页面时只会发出一次 localization 请求，同时保留已持久化的会话语言；登录回调的 `completeLogin()` 也传入会话语言。加载失败不阻断应用启动。

`src/kernel.ts` 给 `provideAbpOAuth()` 传入 `settings.loadUserInfo: true`：授权码换 token 后 oidc-client-ts 会继续请求 `/connect/userinfo`，补全姓名、租户等 claims。个人中心与个人资料页共用 `@abp/account` 的 `useProfile(defaultAvatar)`：优先复用 `AbpManageProfileStateService` 中已缓存的头像；只有 `profile.avatar` 缺失时才并行调用 `AbpProfileService.get()` 与 `AbpProfileService.getPicture()`，并把下载结果的 `tempFilePath` 写入 `profile.avatar`。

### 路由拦截器

`src/interceptors/auth.ts` 在 `createApp()` 启动时通过 `setupAuthInterceptors()` 只注册一次 `uni.addInterceptor('navigateTo', ...)` 与 `uni.addInterceptor('redirectTo', ...)`。白名单常量 `AUTH_ROUTE_WHITELIST` 包含：

- `/pages/home/index/index`
- `/pages/home/todo/index`
- `/pages/home/message/index`
- `/pages/home/mine/index`
- `/pages/public/about/index`
- `/pages/settings/index`
- `/pages/public/login/index`（登录页自身，避免未登录时重定向循环）

路径先去掉 query / hash 并补全前导 `/`，再与白名单精确匹配。白名单路由直接放行；非白名单路由会 `await restoreSession()` 校验 OAuth 会话，已登录放行，未登录时把本次导航的 `url` 改写为登录页。uni-app 的异步 `invoke` 返回 `false` 无法可靠取消导航，因此通过改写目标地址自动跳到登录页。`switchTab` / `reLaunch` 不在拦截范围内；四个 tabBar 页面均已加入白名单。

### HTTP 401 刷新拦截器

`src/interceptors/http.ts` 提供 `AuthHttpInterceptor`，由 `provideAuthHttpInterceptor()` 在 `src/kernel.ts` 中注册，并刻意放在 core 默认拦截器之前，确保在 ABP `_AbpErrorFormat` 解包前先处理原始 401 响应。

1. 收到 401 后，使用 `AbpOAuthService.refreshToken()` 通过 refresh token 换取新的 access token；并发 401 共享同一次刷新请求。
2. 将刷新后的 Bearer token 写回原始 Alova 请求配置，并通过 `Method.send(true)` 重新发起原始请求（保留 URL、方法、查询参数、请求体、超时与其它请求头）。
3. 如果重试请求仍返回 401，或者刷新失败、没有 refresh token，则清理 OAuth 会话并跳转 `/pages/public/login/index`。

重试请求会在 Alova 请求元数据中标记，避免再次进入刷新流程形成循环。

### 个人中心用户卡片

`src/pages/home/mine/index.vue` 顶部卡片绑定 `oauth.user$` / `oauth.isAuthenticated$` 与 `AbpStorage` 恢复的会话：

| 状态   | 左侧头像                                                                                                                                                           | 中间（flex col）                                                                                            | 右侧                  |
| ------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------- | --------------------- |
| 已登录 | `AbpManageProfileState.profile.avatar`（由 `AbpProfileService.get()` 与 `getPicture()` 并行加载后写入的 `tempFilePath`），缺省或图片加载失败显示本地设计的默认头像 | 第一行 `name`（兼容 `given_name`），缺失回落 username；第二行 `租户名 / username`，host 用户只显示 username | 向右箭头 + `个人中心` |
| 游客   | 本地设计的默认头像                                                                                                                                                 | `游客`                                                                                                      | 向右箭头 + `去登录`   |

默认头像为本地设计的 `src/static/images/default-avatar.png`（`#EEEEEE` 浅灰底 + `#BCBCBC` 中性人物剪影），不再使用 Wot 的 `user` 图标；`wd-avatar` 使用 `mode="aspectFit"`、`size=56`、`shape="round"`，内部图片与头像容器同为 56×56，中心完全对齐。

username 依次读取 `preferred_username` / `unique_name` / `username`。租户名依次读取 `tenant_name` / `tenantname` / `tenantName` claim；如果只有 `tenantid` 而没有租户名，会调用 `AbpTenantService.findTenantById` 补全，查询失败时仍展示用户名。游客点击卡片通过 `uni.navigateTo` 进入登录页；已登录卡片通过 `uni.navigateTo` 进入个人资料页 `/pages/home/mine/profile/index`。个人资料页不在路由白名单中，未登录时会按拦截器改写为登录页。

个人中心在 `onShow` 中先等待 `restoreSession()` 完成，再调用 `useProfile(defaultAvatar).loadProfile()`：F5 后 `AbpManageProfileState` 为空时会主动刷新资料与头像；已有缓存头像时复用缓存。下拉刷新传入 `force`，绕过缓存强制刷新，并在 `finally` 中结束下拉动画。加载失败时使用 `profile.loadFailed` 提示。

个人资料页通过 `useProfile(defaultAvatar)` 读取资料与头像：优先使用 `AbpManageProfileState` 已缓存的 `profile.avatar`，不存在时才并行调用 `ABP_PROFILE.get()` 与 `ABP_PROFILE.getPicture()` 并写回状态。页面全部使用 Wot 组件：Cell 从上到下依次为头像、用户名、电子邮件、手机号码、姓氏、名称；头像 Cell 使用 `wd-row align="middle"` 包裹 40px 的 `wd-avatar` 与 `wd-icon-right`（沿用 `wd-cell__arrow-right` 样式），使箭头与头像垂直居中。`wd-navbar` 右上角“编辑”进入编辑态：`src/pages/home/mine/profile/useProfileEdit.ts` 管理表单、`Abp.ConfigState` 的 `Abp.Identity.User.IsUserNameUpdateEnabled` 控制用户名输入框的 `disabled` 状态，`Abp.Identity.User.IsEmailUpdateEnabled` 控制电子邮件 Cell 是否可跳转到更换邮件地址页；保存与取消；保存时调用 `AbpProfileService.update()`，`email` / `phoneNumber` 回传当前资料值，把返回的 `AbpProfileDto` 合并现有头像写回 `AbpManageProfileState`，页面随即显示新资料。 头像 Cell 可点击并通过同级 `useProfileAvatar.ts` 更换头像：`uni.chooseImage()` 选择图片后打开 `wd-img-cropper` 进行 1:1 裁剪（确认/取消按钮复用 `common.confirm` / `common.cancel`），裁剪确认后用返回的 `tempFilePath` 调用 `AbpProfileService.changePicture()` 上传；成功后 `loadProfile(true)` 刷新资料与头像缓存并提示“头像更新成功”，失败时提示“头像更新失败，请稍后重试”。

手机号独立于个人资料编辑：`useProfileEdit` 的表单不包含手机号，编辑态只渲染用户名、电子邮件、姓氏、名称 4 个输入框，手机号 Cell 仅展示当前值；保存 `AbpProfileService.update()` 时仍回传当前 `phoneNumber`，避免 ABP `ProfileAppService.UpdateAsync` 清空已有手机号。显示态点击手机号 Cell 通过 `uni.navigateTo('/pages/home/mine/profile/phone/index')` 进入更换手机号页。该流程由 `phone/` 目录实现：`usePhoneChange.ts` 以模块级响应式草稿共享国家/地区与手机号；`phone/index.vue` 第一行为国家/地区 Cell（显示当前名称并打开 `phone/country/index.vue` 的 `wd-index-bar` + `wd-index-anchor` 字母索引页，选择后返回），第二行为手机号 `wd-input`，`#prefix` 显示所选区号（默认中国大陆 `+86`），点击“下一步”校验后把区号查询参数带到 `phone/verify/index.vue`；验证页第一行以只读 `wd-input` 显示手机号与区号，第二行验证码 `wd-input` 的 `#suffix` 为“获取验证码”按钮，`usePhoneVerification.ts` 调用 `AbpProfileService.sendChangePhoneNumberCode({ newPhoneNumber })` 成功后从 60 秒开始倒计时并禁用按钮，点击“确认更换”调用 `AbpProfileService.changePhoneNumber({ newPhoneNumber, code })`，成功后更新 `AbpManageProfileState.phoneNumber`、提示“手机号更换成功”并返回个人资料页；`newPhoneNumber` 为区号 + 去掉非数字字符的本地号码（如 `+8613800138000`）。国家/地区数据、拼音排序键与分组逻辑在 `countries.ts`：当前语言以 `zh` 开头时按 `nameZh` 的拼音排序并以拼音首字母分组，否则按 `nameEn` 排序并以英文首字母分组；索引页的分组随当前语言响应式变化。

邮件地址独立于个人资料编辑：`useProfileEdit` 的表单不包含电子邮件，编辑态只渲染用户名、姓氏、名称 3 个输入框，电子邮件与手机号 Cell 仅展示当前值；保存 `AbpProfileService.update()` 时仍回传当前 `email` 与 `phoneNumber`。现有 `Abp.Identity.User.IsEmailUpdateEnabled` 设置继续生效：为 `false` 时资料页电子邮件 Cell 不显示跳转箭头，后端的发送与更换接口同样拒绝请求。显示态点击电子邮件 Cell 进入 `/pages/home/mine/profile/email/index`，该流程由 `email/index.vue` 与 `useEmailChange.ts` 实现：第一行为新邮件地址 `wd-input`，第二行为验证码 `wd-input`，其 `#suffix` 为“获取验证码”按钮；发送成功后按钮从 60 秒开始倒计时并禁用，修改邮件地址会清空验证码与倒计时。发送调用 `AbpProfileService.sendChangeEmailCode({ newEmail })`（`POST /api/account/my-profile/send-email-change-code`），确认更换调用 `AbpProfileService.changeEmail({ newEmail, code })`（`PUT /api/account/my-profile/change-email`），成功后更新 `AbpManageProfileState.email`、提示“邮件地址更换成功”并返回个人资料页。后端分别校验 `Abp.Identity.User.IsEmailUpdateEnabled` 与重复邮件地址，发送验证码时使用 `EmailAddressChange` TOTP 生成 6 位验证码并通过 `IAccountEmailSecurityCodeSender` 发送；邮件接口不使用 `SecurityTokenCache`，重复发送限流由发送接口已有机制处理。

个人中心由 Wot 组件与 `@abp/components` 的 `AbpIconCell` 组成：顶部是未设置 `title` 的 `wd-cell-group` + `wd-cell`，使用 prefix 插槽放 `wd-avatar`，title / label 属性展示姓名与 `租户名 / username`，默认插槽展示“去登录 / 个人中心”并由 `is-link` 提供向右箭头；下面的菜单是三组同样不设置 `title` 的 `wd-cell-group`，菜单项使用 `AbpIconCell`（我的待办、消息中心；清除缓存、关于；设置）。`AbpIconCell` 封装 `wd-cell` + 有色 `wd-icon`，颜色使用 Wot 语义变量：待办 / 设置为 `--wot-primary-6` 蓝色，消息为 `--wot-success-main` 绿色，关于为 `--wot-warning-main` 橙色，清除缓存为 `--wot-danger-main` 红色，随 light / dark 主题自动适配。图标使用 Wot `wd-cell__prefix` 类，主题中的 `cellIconSpacingRight: '12px'` 增大图标与文本间距。其中“设置”通过 `uni.navigateTo('/pages/settings/index')` 跳转设置页，设置页在路由白名单中。组间使用 `wd-gap`，页面没有自定义 CSS 或 UnoCSS。

个人中心业务逻辑已拆分到 `src/pages/home/mine/useMine.ts`。点击“清除缓存”会先用 Wot `useDialog` 弹出确认框；取消或关闭弹窗不会修改数据，确认后通过 `container.resolveAll(ABP_STORAGE)` 取得全部存储实例并逐个调用 `clear()`，清理 OAuth user/state、`abp.session`、`abpTimezone`、`abp.theme` 等本地数据，成功后提示“本地缓存已清除”；失败时提示 `mine.clearCacheFailed`。

“关于”入口通过 `uni.navigateTo` 进入 `/pages/public/about/index`，该页面展示 104px 品牌图标、`ABP` / `LINGYUN ABP · uni-app` 标识，以及检查更新、版本、框架、核心和平台信息；关于页已加入路由白名单，游客也可访问。点击“检查更新”时，App 端通过 `plus.runtime.getProperty` 读取当前 `appid` / `version`，H5 端通过 `uni.getAppBaseInfo()` 读取 `appId` / `appVersion`，再调用 `@abp/platform` 的 `AbpPackageService.getLatest({ name, version })`；返回 `null` 时提示已是最新版本，存在新版本时把包信息传入 `AbpUpdatePrompt`，由关于页的 `wd-popup` 居中包裹展示。

关于页逻辑已按页面目录拆分为组合式函数：`useAbout()` 管理版本、检查更新、弹窗状态与取消 / 升级事件，并组合 `usePackageUpdate()`；`usePackageUpdate()` 负责 `get(id)`、Blob 选择、URL 解析、进度与平台分发，App / H5 适配分别由 `useAppPackage()` 与 `useWebPackage()` 提供。`index.vue` 只保留模板、`useI18n()`、`useNavbarBack()` 与 `useAbout()` 调用。

点击“立即升级”后，关于页调用 `AbpPackageService.get(id)` 获取带 `blobs` 的完整包信息。后端 `PackageBlobDto` 不含 `level`，包类型位于 `AbpPackageDto.level`：`AbpPackageLevel.Full` 对应 `apk`，`AbpPackageLevel.Resource` 对应 `wgt`；代码使用该级别选择目标 Blob，并要求其 `url` 路径后缀与级别交叉匹配（忽略 query、hash 与大小写），不匹配或无可用 URL 时提示错误，不会继续安装。匹配到的 `AbpPackageBlobDto.url` 是后端返回的相对路径（如 `api/platform/packages/{id}/blob/{name}`），先通过 `withBaseUrl` 与 Platform API 的基地址拼接后再下载。

App 端使用 `plus.downloader.createDownload` 将包下载到 `_doc/`，监听 `statechanged` 以 `downloadedSize / totalSize` 更新进度，HTTP 2xx 完成后把本地路径交给 `plus.runtime.install`：`apk` 交由系统安装器，`wgt` 在强制更新时传入 `force` 并在安装成功后调用 `plus.runtime.restart()`。下载或安装失败时显示对应错误提示。H5 端通过 `uni.downloadFile` 下载，监听返回任务的 `onProgressUpdate` 同步进度，下载完成后使用临时下载链接保存更新包并提示下载完成；小程序等其他平台提示当前平台不支持自动更新。下载与安装期间，关于页把 `wd-popup` 的 `close-on-click-modal` 设为 false，组件隐藏两个操作按钮并显示“正在下载 / 正在安装”进度状态。

APK 自更新依赖 Android 的 `INSTALL_PACKAGES` / `REQUEST_INSTALL_PACKAGES` 权限；DCloud 云打包除 Google Play 渠道外默认包含这两个权限，Google Play 等禁止应用内自更新的渠道需要改用应用商店更新。

`AbpUpdatePrompt` 是纯展示组件：接收 `rocketImage`、`version`、`title`、`notes`、`downloading`、`progress`、`forceUpdate`、`upgradeText`、`cancelText`、`downloadingText` 等 props，插图路径由调用方传入（关于页使用 `/static/images/update/rocket.png`）；“立即升级”按钮触发 `upgrade` 事件，“下次再说”按钮触发 `cancel` 事件，关于页监听 `upgrade` 执行下载与安装，监听 `cancel` 关闭普通更新弹窗。`version` 与 `title` 显示在橙黄色火箭头部，`notes` 直接传递后端返回的富文本 HTML，由 `rich-text` 渲染；`downloading` 为 true 时两个按钮都替换为下载进度状态。`forceUpdate` 为 true 时隐藏“下次再说”按钮；关于页同时把 `wd-popup` 的 `close-on-click-modal` 设为 false，实现强制更新。组件不包含关闭按钮，普通更新可点击遮罩或“下次再说”关闭，弹窗外层由关于页的 `wd-popup` 负责；火箭发射头图使用 warning 主题色渐变与云朵不规则收口，火箭插画重新设计为静态图（无动画），按钮和进度使用 Wot warning 主题组件。组件通过 `@abp/theme` 的 `useViewportScale(options)` 按窗口宽高整体缩放：手机横屏或可用高度不足时按比例缩小，短边不小于 600px 的平板最高放大到 1.5 倍；组合式函数在挂载时监听 `uni.onWindowResize`，卸载时取消监听。

`src/hooks/useAuth.ts` 导出 `useAuth()` 组合式函数，集中封装 OAuth 服务解析、会话恢复（`restoreSession()`）、`login()`、回调换取登录态（`completeLogin()`）、`goToHome()`、`goToLogin()`、OAuth 回调地址暂存与 `clearOAuthQueryFromUrl()`，并返回响应式的 `user` / `isAuthenticated`。`App.vue` 在 setup 中调用 `useAuth()`，`onLaunch` 先处理回调地址，否则调用 `void restoreSession()` 预热 `AbpStorage` 会话；拦截器在 `invoke` 内调用 `useAuth().restoreSession()`。首页不包含登录守卫；已登录时访问登录页仍会直接进入工作台。刷新页面后会从 `AbpStorage` 恢复 OAuth 会话。

### 主题与精简页面

- `packages/theme/src/lib/styles/light.ts`、`dark.ts` 分别导出 `ConfigProviderThemeVars` 类型的 `lightThemeVars` / `darkThemeVars`，`styles/index.ts` 汇总为 `themeVarsByMode`；两个主题都配置 `cellIconSpacingRight: '12px'`，让使用 Wot `wd-cell__prefix` 的图标与文本保持 12px 间距；
- `packages/theme/src/lib/theme-store.ts` 的 `createThemeStore()` 在闭包内维护跨平台共享主题状态：统一通过 `uni.getSystemInfoSync().theme` 读取系统主题，并用 `uni.onThemeChange()` 监听；不使用 `window` 特性与 `#ifdef H5` 条件编译；主题偏好 `themePreference` 支持 `light` / `dark` / `system`（默认 `system`），设置页确认后调用 `setThemePreference()` 把偏好持久化到 `uni` 存储的 `abp.theme`；只有选择“跟随系统”时，实际 `theme` 才随系统主题变化；该 store 通过 `provideAbpTheme()` 以单例注册到 `@abp/core` 容器；
- `App.ku.vue` 使用 `<wd-config-provider :theme="theme" :theme-vars="themeVars" :custom-style="pageStyle">` 包裹 `KuRootView`；`pageStyle` 只通过 Wot 主题变量设置全局背景（`var(--wot-filled-bottom)`）与文字颜色，并适配 `--window-top` / `--window-bottom` 高度，不再在页面里手写背景 CSS；`main.ts` 引入 `@wot-ui/ui/styles/theme/index.scss` 加载 Wot 主题变量，`App.vue` 已没有 `<style>` 块；
- `src/pages/settings/index.vue` 只使用 Wot 组件，业务逻辑拆分到同级 composables：`useSettingsTheme.ts` 管理主题选项、picker、确认弹窗与持久化，`useSettingsLanguage.ts` 从 `AbpConfigStateService.getOne('localization')?.languages` 生成语言选项并处理切换（`refreshLocalization(cultureName)` 后调用 `AbpI18nService.setLanguage(cultureName)`）；`useSettingsTimezone.ts` 通过 `ABP_TIMEZONE` 与 `ABP_TIMEZONE_SETTING` 管理时区：仅 `isUtcClockEnabled$` 为真时允许打开 picker，首次打开调用 `getTimeZones()` 并映射为 `{ label: name, value }`，确认后调用 `setMyTimeZone(timeZone)` 并同步 `AbpTimezoneService.setTimezone()`，失败使用 `settings.timeZoneLoadFailed` 提示；模板把主题、语言、时区三个 picker 入口与通知入口共四个 `AbpIconCell` 放在同一个 `wd-cell-group border` 中且不使用 `wd-gap`：主题使用 `skin` 图标与自定义色 `#D97706`，语言使用 `language` 图标与 `#16A34A`，时区使用 `time-line` 图标与 `#2563EB`，通知使用 `notification` 图标与 `#DC2626`，均为 `is-link`；主题、语言、时区打开对应 `wd-picker`，通知跳转到 `/pages/settings/notifications/index`；
- `packages/theme/src/lib/theme-store.ts` 的 `syncNativeTheme()` 从 `nativeThemeColorsByMode` 取主题色并调用 `uni.setNavigationBarColor()` 与 `uni.setTabBarStyle()`：原生导航栏与 tabBar 背景、tabBar 选中色 / 未选中色随 light / dark 切换（选中色使用 Wot 默认主色：浅色 `#146c5b`，深色 `#aed1ca`）；只由 `App.ku.vue` 的 `useTheme()` 订阅，`onMounted` / `onShow` 中同步原生主题，因此从设置页返回或切换 tab 后也会生效；页面不再各自调用 `useNativeTheme()`；
- 首页、待办页面只保留一个 `<view>{{ pagePath }}</view>`，由 `src/hooks/usePagePath.ts` 从 `getCurrentPages()` 读取当前路由；消息页使用 `useMyNotifications()` / `useNotificationSerializer()` 与 Wot `wd-drop-menu-item`、`wd-card`、`wd-pagination` 实现通知列表、已读筛选、排序和分页，页面高度固定为减去 `window-top` / `window-bottom` 后的视口高度，导航栏与筛选栏固定在顶部，列表在内部 `scroll-view` 滚动；
- 页面样式约定：除主题配置文件外禁止手写 CSS / UnoCSS，统一使用 Wot 组件；确实需要定制样式的复杂页面须先确认。UnoCSS 的插件与依赖仍保留，后续需要时再使用。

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

| 命令                                     | 作用                                                                |
| ---------------------------------------- | ------------------------------------------------------------------- |
| `pnpm dev`                               | 等同于 `pnpm dev:h5`                                                |
| `pnpm dev:h5`                            | 启动 uni H5 开发服务器（直接加载 packages 源码，带 Vite HMR）       |
| `pnpm build:h5`                          | H5 生产构建，输出 `dist/h5`                                         |
| `pnpm dev:app`                           | App 开发模式监听编译，输出 `dist/app`                               |
| `pnpm build:app`                         | App 发行资源构建，输出 `dist/app`                                   |
| `pnpm dev:mp` / `pnpm dev:mp-weixin`     | 微信小程序开发模式监听编译，输出 `dist/mp-weixin`                   |
| `pnpm build:mp` / `pnpm build:mp-weixin` | 微信小程序生产构建，输出 `dist/mp-weixin`                           |
| `pnpm build`                             | 顺序执行 H5、App、微信小程序生产构建                                |
| `pnpm build:packages`                    | 编译全部 pack                                                       |
| `pnpm dev:packages`                      | 可选：监听 pack 的 tsc 编译（H5 开发 HMR 不依赖）                   |
| `pnpm typecheck`                         | 构建 packages + `vue-tsc` 检查根应用 + `tsc` 检查测试               |
| `pnpm test`                              | 构建 packages 后执行 `vitest run`                                   |
| `pnpm test:oauth:integration`            | 对着已启动的 oidc-mock-server 执行真实 OAuth 授权码 + PKCE 集成测试 |
| `pnpm test:watch`                        | 监听模式运行 Vitest                                                 |
| `pnpm lint` / `pnpm lint:fix`            | Oxlint 检查 / 自动修复（warning 也视为失败）                        |
| `pnpm format` / `pnpm format:check`      | Oxfmt 写入 / 只检查格式                                             |
| `pnpm check`                             | `format:check` → `lint` → `typecheck` → `test` → 三端构建           |

`dev:*` 写入的 App 和小程序产物是未压缩、带 sourcemap 的开发版本；H5 dev 在内存中编译，不生成静态目录。子包源码在开发模式下被直接监听和加载，不再需要先执行 `build:packages`。

## 三端运行

### H5

`pnpm dev:h5` 提供浏览器开发服务与 Vite HMR。生产文件位于 `dist/h5`，默认使用 hash 路由（`manifest.config.ts` 的 `h5.router`），可直接部署到任意静态服务器。

### App

```powershell
pnpm dev:app
# 发行资源
pnpm build:app
```

CLI 生成的是 App 资源，不直接安装到手机。用 HBuilderX 打开项目根目录 `apps/uni-app` 进行真机 / 模拟器运行，或将 `dist/app` 作为本地目录导入 HBuilderX 后运行、云打包。`dev:app` 会持续更新 `dist/app`。

`manifest.config.ts` 中的 `appid` 为占位值 `__UNI__6F3A9C2`；正式发行前替换为 DCloud 开发者中心的 AppID，并补齐签名、权限、原生 SDK 配置。

### 微信小程序（MP）

```powershell
pnpm dev:mp
# 或 pnpm build:mp-weixin
```

在微信开发者工具中导入 `dist/mp-weixin`。`manifest.config.ts` 的 `mp-weixin.appid` 留空时开发工具使用 `touristappid`；联调与发布前填写自己的小程序 AppID，并在公众平台配置 request 合法域名。App 与小程序没有浏览器式 HMR，但 uni watch 会直接监听 `packages/*/src` 并持续重建应用产物，开发者工具 / HBuilderX 随即可用新产物运行，无需额外的子包 tsc watch。

## 底部导航（TabBar）

`src/tabbar/config.ts` 定义统一的 `abpTabBar`，由 `pages.config.ts` 交给 uni-app 生成原生 `tabBar`，H5、App、微信小程序共用：

| 顺序 | 文案 | 页面路径                   | 图标（未选中 / 选中）                |
| ---- | ---- | -------------------------- | ------------------------------------ |
| 1    | 首页 | `pages/home/index/index`   | `home.png` / `home-active.png`       |
| 2    | 待办 | `pages/home/todo/index`    | `todo.png` / `todo-active.png`       |
| 3    | 消息 | `pages/home/message/index` | `message.png` / `message-active.png` |
| 4    | 我的 | `pages/home/mine/index`    | `mine.png` / `mine-active.png`       |

- 图标为 `src/static/tabbar/` 下的 81×81 PNG，未选中为中性灰、选中态资产为 Wot UI 默认主色 `#1C64FD`；
- 所有页面使用 `wd-navbar` 替代默认导航栏：`pages.config.ts` 的 `globalStyle.navigationStyle` 为 `custom`，各页面的 `wd-navbar` `title` 直接使用 `t('xxx')`（tab 页使用 `tabbar.*`，其余使用 `profile.title` / `login.title` / `settings.title`）；非 tab 子页通过 `useNavbarBack()` 显示并处理返回箭头；
- tabBar 使用原生组件；`src/tabbar/config.ts` 文案使用 `%tabbar.*%` 占位符，由主应用 `src/locale/*.json` 语言包解析；`syncNativeTheme()` 会按主题同步原生 tabBar 的选中色、背景色、未选中色；
- 登录页不是 tabBar 页面；四个 tabBar 页面都在路由白名单内，游客可以直接访问；
- 四个 tabBar 页面统一归类到 `src/pages/home/` 下的 `index`、`todo`、`message`、`mine` 子目录；
- **首页**、**待办** 已删除原有演示内容，只通过一个 `<view>` 显示当前页路径（`/pages/home/index/index`、`/pages/home/todo/index`）；**消息** 通过 `useMyNotifications()` 调用 `AbpMyNotificationService.getList`，默认展示未读通知且不排序，使用两个 Wot `wd-drop-menu-item` 分别控制 `all / UnRead / Read` 筛选与 `none / creationTime desc / creationTime asc` 排序，使用 `wd-pagination` 分页，每页 10 条；页面固定为视口高度，导航栏和筛选栏不随列表滚动，分页、筛选或排序后列表回到顶部；点击通知时通过 `useDialog()` + `wd-dialog` 展示标题、时间、说明与正文，未读通知通过 `markAsRead()` 调用 `markReadState` 并刷新列表，Markdown 经 `markdown-it` 转成 HTML 后与 HTML 正文一起交给 `wd-rich-text`；
- **我的**按类似微信的个人页设计，使用未设置 `title` 的 `wd-cell-group` 组合：顶部资料 Cell 根据登录状态展示 `游客 / 去登录` 或用户资料 / `个人中心`，下方提供“我的待办 / 消息中心 / 清除缓存 / 关于 / 设置”入口；五个菜单项使用 `@abp/components` 的 `AbpIconCell`，左侧是随主题适配的 Wot 语义色 `wd-icon`，并与文本保持 12px 间距；顶部资料展示由 `wd-avatar` 的 prefix 插槽承载；
- 四个页面均无 `<style>` 块、无 UnoCSS 工具类；消息页仅使用内联 `flex` / 高度布局样式固定视口与内部滚动；Wot 组件主题由 `App.ku.vue` 的 `wd-config-provider` 统一提供。

## 目录

```text
apps/uni-app/
├─ src/                               # uni-app 宿主应用
│  ├─ kernel.ts                       # 组合根：setupAbpKernel() 初始化 core + oauth + account + theme + i18n 容器
│  ├─ main.ts                         # createSSRApp，app.use(i18n)，挂载到 uni 运行时，注入 container
│  ├─ locale/                         # 主应用 vue-i18n 初始化与 Ux 文案 JSON
│  │  ├─ index.ts                     # createI18n 实例（main.ts 安装、kernel 注入）
│  │  ├─ zh-Hans.json                 # 简体中文文案（Ux 资源）
│  │  └─ en.json                      # 英文文案（Ux 资源）
│  ├─ components/
│  │  ├─ AbpBrandIcon/
│  │  │  └─ AbpBrandIcon.vue           # ABP 品牌图标组件（登录页 / 关于页共用）
│  │  └─ AbpUpdatePrompt/
│  │     └─ AbpUpdatePrompt.vue        # 更新提示：静态火箭、版本说明、横屏/平板缩放与下载进度
│  ├─ hooks/
│  │  ├─ useAuth.ts                   # OAuth 会话恢复、登录、回调与页面跳转
│  │  ├─ useNavbarBack.ts             # wd-navbar 子页返回按钮状态与 navigateBack
│  │  └─ usePagePath.ts               # 当前页面路由
│  ├─ interceptors/
│  │  ├─ auth.ts                      # navigateTo / redirectTo 身份校验与路由白名单
│  │  ├─ http.ts                      # 401 刷新、重试与登录跳转 HTTP 拦截器
│  │  └─ index.ts                     # 拦截器导出
│  ├─ App.vue                         # 应用入口：onLaunch 处理 OAuth 回调
│  ├─ App.ku.vue                      # wd-config-provider 包裹 KuRootView
│  ├─ pages/
│  │  ├─ home/
│  │  │  ├─ index/index.vue           # 首页：仅显示当前页路径
│  │  │  ├─ todo/index.vue            # 待办：仅显示当前页路径
│  │  │  ├─ message/index.vue         # 消息：仅显示当前页路径
│  │  │  ├─ mine/
│  │  │  │  ├─ index.vue              # Wot Cell 个人中心（资料 + 菜单 + 设置）
│  │  │  │  └─ useMine.ts             # 个人中心展示、刷新、导航与清除缓存逻辑
│  │  │  └─ mine/profile/
│  │  │     ├─ index.vue              # 个人资料：查看/编辑（用户名受设置控制，邮箱/手机号独立流程）
│  │  │     ├─ useProfileAvatar.ts    # 选择图片、wd-img-cropper 裁剪与 changePicture 上传
│  │  │     ├─ useProfileEdit.ts      # 编辑表单、设置校验、AbpProfileService.update 提交
│  │  │     ├─ phone/
│  │  │     │  ├─ index.vue           # 更换手机号：国家/地区选择 + 手机号输入
│  │  │     │  ├─ countries.ts        # 国家/地区、区号、拼音排序键与按语言分组
│  │  │     │  ├─ usePhoneChange.ts   # 手机号流程响应式草稿状态
│  │  │     │  ├─ usePhoneVerification.ts # 发送验证码、60 秒倒计时与更换提交
│  │  │     │  ├─ country/index.vue   # 国家/地区字母索引选择页
│  │  │     │  └─ verify/index.vue    # 验证手机号：手机号 + 验证码
│  │  │     └─ email/
│  │  │        ├─ index.vue           # 更换邮件地址：新邮件地址 + 验证码
│  │  │        └─ useEmailChange.ts   # 发送验证码、60 秒倒计时与更换提交
│  │  ├─ settings/
│  │  │  ├─ index.vue                 # 设置：单组 AbpIconCell（主题 + 语言 + 时区）
│  │  │  ├─ useSettingsTheme.ts       # 主题选项、picker 与确认弹窗逻辑
│  │  │  ├─ useSettingsLanguage.ts    # 语言选项、切换与本地化刷新逻辑
│  │  │  └─ useSettingsTimezone.ts    # 时区选项、加载与更新逻辑
│  │  └─ public/
│  │     ├─ about/
│  │     │  ├─ index.vue              # 关于：品牌图标、版本、技术栈与 useAbout 接入
│  │     │  ├─ useAbout.ts            # 版本、检查更新、弹窗状态与取消 / 升级事件
│  │     │  ├─ usePackageUpdate.ts    # get(id)、level / URL 校验、地址 / 文件名与升级编排
│  │     │  ├─ usePackageUpdate.spec.ts # 更新包选择、URL 拼接与文件名单元测试
│  │     │  ├─ useAppPackage.ts       # App 端 plus.downloader 下载进度与 plus.runtime.install 封装
│  │     │  ├─ useAppPackage.spec.ts  # App 下载进度、APK / WGT 安装与重启单元测试
│  │     │  ├─ useWebPackage.ts       # H5 端 uni.downloadFile 进度与临时下载链接保存
│  │     │  └─ useWebPackage.spec.ts  # H5 下载进度、失败处理与保存单元测试
│  │     └─ login/index.vue           # SSO 登录页（普通页面，由“去登录”进入）
│  ├─ static/abp-icons/mark.svg        # UnoCSS 本地 abp-icons 图标集
│  ├─ static/brand/abp-icon.svg       # ABP 品牌图标矢量源
│  ├─ static/brand/abp-icon.png       # ABP 品牌图标 512px 透明位图
│  ├─ static/images/default-avatar.png # 本地设计的默认用户头像（浅灰底 + 中性人物剪影）
│  ├─ static/images/update/rocket.svg  # 更新提示火箭插画矢量源
│  ├─ static/images/update/rocket.png  # 更新提示火箭 512px 透明位图
│  ├─ static/tabbar/*.png             # 4 组原生 tabBar 图标（普通 / 选中）
│  ├─ tabbar/config.ts                # tabBar 文案（vue-i18n t 取值）、颜色、路径与图标配置
│  ├─ types/                          # 插件生成的组件 / 自动导入 / 页面类型（已忽略）
│  ├─ env.d.ts
│  ├─ manifest.json                   # UniManifest 生成（已忽略）
│  └─ pages.json                      # UniPages 生成（已忽略）
├─ packages/
│  ├─ tsconfig.json                   # solution references：components / core / oauth / account / setting-management / platform / i18n / theme / notifications
│  ├─ account/                        # @abp/account（账户 HTTP 代理 + account-core 无 DOM 服务）
│  │  ├─ package.json / tsconfig.json / README.md
│  │  ├─ dist/                        # tsc 构建产物（已忽略）
│  │  └─ src/
│  │     ├─ public-api.ts             # 包唯一出口
│  │     └─ lib/
│  │        ├─ composables/           # useProfile：资料加载、缓存优先与头像回退
│  │        ├─ models/                # account / profile / link-user / claim / security-log / passkey DTO
│  │        ├─ services/              # 6 个 HTTP 代理 + AuthWrapper / TenantBox / ManageProfileState（profile 类型含 avatar）
│  │        ├─ tokens/                # ABP_ACCOUNT* / ABP_PROFILE* 等服务 Token
│  │        ├─ providers/             # provideAbpAccount
│  │        └─ constants.ts           # remoteServiceName = AbpAccount
│  ├─ setting-management/             # @abp/setting-management（设置管理 HTTP 代理）
│  │  ├─ package.json / tsconfig.json / README.md
│  │  ├─ dist/                        # tsc 构建产物（已忽略）
│  │  └─ src/
│  │     ├─ public-api.ts             # 包唯一出口
│  │     └─ lib/
│  │        ├─ models/                # AbpTimeZone（时区显示名与 IANA 值）
│  │        ├─ services/              # AbpTimezoneSettingService
│  │        ├─ tokens/                # ABP_TIMEZONE_SETTING
│  │        ├─ providers/             # provideAbpSettingManagement
│  │        └─ constants.ts           # remoteServiceName = AbpSettingManagement
│  ├─ platform/                       # @abp/platform（Platform HTTP 代理）
│  │  ├─ package.json / tsconfig.json / README.md
│  │  ├─ dist/                        # tsc 构建产物（已忽略）
│  │  └─ src/
│  │     ├─ public-api.ts             # 包唯一出口
│  │     └─ lib/
│  │        ├─ models/                # 数据字典 / 反馈 / 布局 / 菜单 / 消息 / 应用包 / 企业 DTO
│  │        ├─ services/              # 12 个平台服务 HTTP 代理，共 73 个 action
│  │        ├─ tokens/                # ABP_DATA / ABP_MENU / ABP_PACKAGE 等平台 Token
│  │        ├─ providers/             # provideAbpPlatform
│  │        └─ constants.ts           # remoteServiceName = Platform
│  ├─ notifications/                  # @abp/notifications（Notifications HTTP 代理）
│  │  ├─ package.json / tsconfig.json / README.md
│  │  ├─ dist/                        # tsc 构建产物（已忽略）
│  │  └─ src/
│  │     ├─ public-api.ts             # 包唯一出口
│  │     └─ lib/
│  │        ├─ models/                # 通知 / 订阅 / 发送记录 / 通知定义 DTO 与枚举
│  │        ├─ services/              # 6 个通知服务 HTTP 代理，共 27 个 action
│  │        ├─ tokens/                # ABP_NOTIFICATION / ABP_MY_NOTIFICATION 等 Token
│  │        ├─ providers/             # provideAbpNotifications
│  │        └─ constants.ts           # remoteServiceName = Notifications
│  ├─ components/                     # @abp/components（可复用 Wot 组件）
│  │  ├─ package.json / tsconfig.json / README.md
│  │  ├─ dist/                        # tsc 构建产物（已忽略）
│  │  └─ src/
│  │     ├─ public-api.ts             # 包出口，导出 AbpIconCell
│  │     ├─ icon-cell.ts              # wd-cell + 语义色 wd-icon 的 render 组件
│  │     └─ shims-vue.d.ts            # *.vue 模块声明（供 pack 的 tsc 编译）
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
│  ├─ i18n/                           # @abp/i18n（vue-i18n 实例注入与 ABP 本地化适配）
│  │  ├─ package.json / tsconfig.json / README.md
│  │  ├─ dist/                        # tsc 构建产物（已忽略）
│  │  └─ src/
│  │     ├─ public-api.ts             # 包唯一出口
│  │     └─ lib/
│  │        ├─ services/              # AbpI18nService：t / t$ → 注入的 vue-i18n；监听 localization 动态 merge
│  │        ├─ providers/             # provideAbpI18n(i18n)
│  │        ├─ tokens/                # ABP_I18N / ABP_I18N_INSTANCE
│  │        └─ composables/           # useI18n
│  └─ theme/                          # @abp/theme（Wot 主题变量、偏好状态、原生同步与视口缩放）
│     ├─ package.json / tsconfig.json / README.md
│     ├─ dist/                        # tsc 构建产物（已忽略）
│     └─ src/
│        ├─ public-api.ts             # 包唯一出口
│        └─ lib/
│           ├─ models/                # ThemeMode / ThemePreference
│           ├─ styles/                # light / dark ConfigProviderThemeVars 与 native 颜色
│           ├─ composables/           # useTheme、useThemePreference 与 useViewportScale
│           ├─ tokens/                # ABP_THEME
│           ├─ providers/             # provideAbpTheme（useFactory 注册唯一 store）
│           └─ theme-store.ts         # createThemeStore 闭包状态、监听与原生同步
├─ scripts/
│  ├─ ensure-uni-config.mjs
│  └─ seeds/{manifest,pages}.json
├─ docs/preview-login-*.png           # SSO 登录页浅色 / 深色截图
├─ docs/preview-mine-*.png            # 游客 / 已登录个人中心浅色 / 深色截图
├─ docs/preview-settings-*.png        # 设置页浅色 / 深色与切换确认弹窗截图
├─ docs/preview-path-home.png         # 精简后的路径视图截图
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

## 通用组件（`@abp/components` pack）

`packages/components` 是独立的界面组件 pack（`@abp/components`，版本 `0.1.0`），通过根依赖 `"@abp/components": "workspace:*"` 供宿主使用，完整说明见 [packages/components/README.md](./packages/components/README.md)。

- `AbpIconCell`：封装 Wot `wd-cell` 的 prefix 图标单元格，接收 `title`、`icon`、`iconColor`、`iconSize`、`isLink` 等属性，其余属性、事件与 slot 转发给 `wd-cell`；图标使用 Wot 的 `wd-cell__prefix` 类以跟随 `cellIconSpacingRight` 主题 token。
- 组件使用 TypeScript render 函数实现，`packages/components/tsconfig.json` 声明 `*.vue` shim 以便 `tsc -b packages` 编译，同时由 Vite 处理 Wot `.vue` 依赖。
- 个人页的“我的待办 / 消息中心 / 清除缓存 / 关于 / 设置”已改为使用 `AbpIconCell`，图标与文本间距由 `styles/light.ts`、`styles/dark.ts` 的 `cellIconSpacingRight: '12px'` 控制。

## 账户模块（`@abp/account` pack）

`packages/account` 合并 Angular `@abp/ng.account` / `@abp/ng.account.core` 的非 DOM 逻辑，并以 `aspnet-core/modules/account`（ABP 10.7）为准补齐接口，共覆盖 57 个 HTTP action，完整清单与服务方法见 [packages/account/README.md](./packages/account/README.md)。

- 6 个 HTTP 代理：`AbpAccountService`（17）、`AbpProfileService`（18）、`AbpIdentityLinkUserService`（8）、`AbpMyClaimService`（2）、`AbpMySecurityLogService`（3）、`AbpIdentityUserPasskeyService`（7）；
- 相比 Angular 11 proxy 补上 `verifyPasswordResetToken`、DynamicClaims refresh、全部 LINGYUN Account/Profile/LinkUser/Claim/SecurityLog/passkey action，并补齐 `IdentityUserDto` 的 `accessFailedCount` / `entityVersion` / `lastPasswordChangeTime`；后端 C# proxy 缺失的 passkey 也按 HttpApi 源码纳入；
- `AbpProfileService.changePicture(filePath)` 走 uni upload，`getPicture()` 走 uni download 并返回 `tempFilePath`/`statusCode`；`@abp/core` 的 HTTP 适配器补充了 `uni.downloadFile` 响应归一化，不创建 DOM / Blob URL；
- account-core 的 `AbpAuthWrapperService` 只保留多租户与本地登录配置的响应式判断，`AbpTenantBoxService` 只保留无 UI 的租户切换，`AbpManageProfileStateService` 用 Vue `ComputedRef` 替代 Angular Observable，其 `profile` 类型为扩展了 `avatar?: string` 的 `AbpManageProfileDto`；`useProfile(defaultAvatar)` 统一加载资料与头像：优先使用已缓存的 `profile.avatar`，不存在时才调用接口，并在缺失或失败时回落默认头像；
- 不迁移 Angular 组件/模板/表单、Router/guards/resolvers、extensible form contributors、Toast/modal、Host Web login/logout/check-password、external logins、QR code、captcha、WorkWeixin OAuth 与 WebAuthn `navigator.credentials` 等 DOM/浏览器内容。

## 设置模块（`@abp/setting-management` pack）

`packages/setting-management` 提供 ABP SettingManagement 的时区 HTTP 代理，对应后端 `aspnet-core/modules/settings` 的 `TimeZoneSettingsController`，只负责 IoC 注册与 HTTP 调用，不包含页面或 UI 状态。完整 API、宿主用法与测试说明见 [packages/setting-management/README.md](./packages/setting-management/README.md)。

- `provideAbpSettingManagement()` 注册模块 `@abp/setting-management`、`AbpTimezoneSettingService` 与 `ABP_TIMEZONE_SETTING`；宿主 `src/kernel.ts` 已在 account 之后组合；
- `AbpTimezoneSettingService` 通过 `ABP_HTTP` 访问 `/api/setting-management/timezone*`，`apiName` 固定为 `AbpSettingManagement`；提供 `getTimeZone()`、`getMyTimeZone()`、`getTimeZones()`、`setMyTimeZone(timezone)`、`update(timezone)`；
- `AbpTimeZone` 等价于 `AbpNameValue`（`{ name, value }`），`getTimeZones()` 返回展示名与 IANA 值；两个更新方法通过查询参数传递 `encodeURIComponent(timezone)`，不发送请求体；
- 请求复用宿主统一的结果解包、RemoteServiceError 与 OAuth 401 刷新重试链；系统时区读取与更新需要后端 `SettingManagement.TimeZone` 权限，当前用户时区与可选时区接口需要已认证用户；
- 宿主设置页通过 `useSettingsTimezone.ts` 组合 core 的 `ABP_TIMEZONE` 与本包的 `ABP_TIMEZONE_SETTING`：仅 UTC 时钟模式允许编辑，首次打开时加载时区列表，确认后调用 `setMyTimeZone()` 并同步 `AbpTimezoneService.setTimezone()`，失败使用 `settings.timeZoneLoadFailed` 提示。

## Platform 模块（`@abp/platform` pack）

`packages/platform` 根据 `aspnet-core/modules/platform/LINGYUN.Platform.HttpApi` 创建，覆盖 12 个公开控制器、73 个 HTTP action，包含数据字典与公用数据、反馈与附件、布局、菜单、用户/角色菜单绑定、收藏菜单、邮件/短信消息、应用包与企业门户。完整 API、模型和宿主用法见 [packages/platform/README.md](./packages/platform/README.md)。

- `provideAbpPlatform()` 注册模块 `@abp/platform`、12 个服务类与对应的 12 个 Token；宿主 `src/kernel.ts` 已在 account 之后组合；
- 所有代理通过 `ABP_HTTP` 调用 `/api/platform/*`，`apiName` 固定为 `Platform`，复用结果解包、RemoteServiceError 与 OAuth 401 刷新重试链；
- 动态路径段使用 `encodeURIComponent`；列表查询使用 `params`，菜单 `getUserMenus()` 的 `roles` 数组按重复 key 显式序列化；无请求体 POST 的 HTTP 选项作为第三个参数传入；
- `AbpFeedbackAttachmentService` 与 `AbpPackageService` 使用 uni upload/download 适配，下载返回 `AbpRemoteDownloadedFile` 的 `tempFilePath` 与 `statusCode`，不创建 DOM / Blob URL；
- 不纳入 `integration-api` 消息集成接口与 VueVbenAdmin 专属主题接口；反馈评论服务没有对应 HttpApi 控制器，只导出响应中的 `AbpFeedbackCommentDto`。后端权限由各控制器的 `[Authorize]` 控制，本包不做权限判断。

## Notifications 模块（`@abp/notifications` pack）

`packages/notifications` 根据 `aspnet-core/modules/realtime-notifications/LINGYUN.Abp.Notifications.HttpApi` 创建，覆盖 6 个公开控制器、27 个 HTTP action，包含通知发送与可用定义、当前用户通知、订阅、发送记录、通知分组定义与通知定义。完整 API、模型和宿主用法见 [packages/notifications/README.md](./packages/notifications/README.md)。

- `provideAbpNotifications()` 注册模块 `@abp/notifications`、6 个服务类与对应的 6 个 Token；宿主 `src/kernel.ts` 已在 Platform 之后组合；
- 所有代理通过 `ABP_HTTP` 调用 `/api/notifications/*`，`apiName` 固定为 `Notifications`，复用结果解包、RemoteServiceError 与 OAuth 401 刷新重试链；
- `MyNotificationController` 保持后端路由拼写 `/api/notifications/my-notifilers`；`isSubscribed` 将 `Name` 放在路径、`Provider` 放在查询参数；`unSubscribe` 的 `Name` / `Provider` 通过查询参数传递，不发送请求体；定义名称编码后放在路径中；
- 所有控制器均要求认证，发送通知、发送记录与定义管理由后端权限校验；
- `useMyNotifications()` 封装当前用户通知列表：默认只请求未读通知、不传 `sorting`、每页 10 条，并通过 `refresh` / `changePage` / `setReadState` / `setSorting` 管理分页、已读筛选与 `creationTime asc/desc` 排序；`markAsRead()` 保留通知 DTO 中的字符串 ID（雪花长整型）调用 `markReadState` 标记为已读并刷新列表，避免 `Number()` 精度丢失；`useNotificationSerializer()` 从 `data.extraProperties` 解析标题、内容和说明，按 ABP 本地化资源解析 `L` 字段并替换参数占位符；`useNotificationContent()` 根据 `contentType` 区分纯文本、JSON、HTML 与 Markdown，Markdown 使用 `markdown-it` 渲染；
- 宿主 `src/pages/home/message/index.vue` 使用上述组合式函数与 Wot `wd-drop-menu-item`、`wd-card`、`wd-pagination`、`wd-dialog`、`wd-rich-text` 实现消息列表、详情对话框和已读标记；HTML / Markdown 正文由 `wd-rich-text` 展示，文本与 JSON 使用 `wd-text`；本包不包含页面 UI、轮询或 SignalR 实时连接。
- `useMySubscriptions()` 加载当前订阅、可订阅通知定义与提供者，实现单提供者订阅、全部提供者订阅和退订；宿主 `src/pages/settings/notifications/index.vue` 使用 Wot `wd-cell` + `wd-picker` 选择通知渠道，`wd-collapse` 按通知分组展示，`wd-switch` 切换订阅状态。

## 国际化（`@abp/i18n` pack）

`src/locale`（主应用）负责 i18n 初始化与本地化资源：`src/locale/index.ts` 使用 `vue-i18n` 官方 `createI18n({ legacy: false, globalInjection: true, messages: ... })`，直接以 `src/locale/zh-Hans.json` / `en.json` 的 `Ux` 资源初始化，并在 `main.ts` 通过 `app.use(i18n)` 安装。`packages/i18n` 只保留 `AbpI18nService` 适配：`src/kernel.ts` 调用 `provideAbpI18n(i18n)` 把主应用的 vue-i18n 实例注入容器；服务监听 `AbpConfigStateService.localization` 的变化，把 ABP `resources` / `values` 以 `ResourceName::Key` 动态 `mergeLocaleMessage()` 到当前 culture，并通过 `t()` / `t$()` 使用该实例；`setLanguage()` 同时更新 `i18n.global.locale`、核心会话语言与 `uni.setLocale()`。全部页面文案均为 i18n key。设置页的语言选项从 `localization.languages` 动态生成；切换语言时先 `refreshLocalization(cultureName)` 加载对应文化资源，再调用 `AbpI18nService.setLanguage(cultureName)` 同步 vue-i18n、会话语言与 `uni.setLocale()`。

uni-app 对接：`src/tabbar/config.ts` 沿用当前配置，使用 `%tabbar.home%` 等占位符，由 uni-app 直接读取 `src/locale/{zh-Hans,en}.json` 语言包解析。`pages.config.ts` 的 `globalStyle.navigationStyle` 设置为 `custom` 后，全部页面统一在模板顶部使用 `wd-navbar`，`title` 直接使用 `t('xxx')`（tab 页用 `tabbar.*`，设置 / 个人资料 / 登录页用各自标题 key）；非 tab 子页 `left-arrow` 由 `useNavbarBack()` 控制并处理返回。`App.ku.vue` 只负责主题包裹，不再调用 `uni.setNavigationBarTitle()`。本实现不使用 `%key%` 页面标题占位符或同步脚本，也不使用 `usePageTitle()` / `useTabBarI18n()` hooks。完整说明见 [packages/i18n/README.md](./packages/i18n/README.md)。

## OAuth / OIDC（独立 `@abp/oauth` pack）

OAuth 不在 core 内：`packages/oauth` 是独立 pack（`@abp/oauth`，版本 `0.1.0`），依赖 `@abp/core` 与 `oidc-client-ts` 3.5.0。完整 API、配置项与安全说明见 [packages/oauth/README.md](./packages/oauth/README.md)。

- `provideAbpOAuth(options?)` 注册 `@abp/oauth` 模块；`createAbpApp(provideAbpCore(...), provideAbpOAuth(...), provideAbpAccount(...))` 组合模块；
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

`readEnvironment()` 新增读取 `VITE_OAUTH_CLIENT_ID`、`VITE_OAUTH_REDIRECT_URI`、`VITE_OAUTH_POST_LOGOUT_REDIRECT_URI`、`VITE_OAUTH_SCOPE`、`VITE_OAUTH_RESPONSE_TYPE`（与原有 `VITE_OAUTH_ISSUER` 一起进入 `environment.oAuthConfig`）。宿主 `src/kernel.ts` 已组合 `provideAbpCore(...)`、`provideAbpOAuth(...)` 与 `provideAbpAccount(...)`，其中 OAuth 通过 `settings.loadUserInfo: true` 在回调后加载 `/connect/userinfo`；仓库 `.env` 默认指向本地后端 `http://localhost:30000` 和公共客户端 `vue-oauth-client`，回调为 `http://localhost:5173/`。接入其他 IdP 时替换这些变量即可。缺少必填 OIDC 设置时，解析 OAuth / HTTP 服务会抛出 `[abp.oauth] Missing required OIDC settings`。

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
- `packages/tsconfig.json`：project references 列表（`./components`、`./core`、`./oauth`、`./account`、`./setting-management`、`./platform`、`./i18n`、`./theme`、`./notifications`）；九个 pack 分别输出到各自的 `dist`，入口均为 `src/public-api.ts`；components pack 额外声明 `*.vue` 模块 shim 以支持 TS render 函数组件编译；platform、notifications pack 只依赖 core；`useProfile` 优先使用已缓存的 `profile.avatar`，不存在时并行调用 `get()` 与 `getPicture()` 并把 `tempFilePath` 写入 `profile.avatar`。
- `tsconfig.test.json`：继承根配置并加入 Vitest 类型，检查 `packages/*/src/**/*.spec.ts` 与 `src/**/*.spec.ts`。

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

`pages.config.ts` 同时配置 Wot 的 `^wd-(.*)` easycom 规则，保障非 Vite / HBuilderX 场景的组件解析。`wot-ui-resolver.ts` 接受 `wd-button` 与 `WdButton` 两种写法。Wot 2.5.1 的 `wd-rich-text` 内部递归组件位于 `components/wd-rich-text/render/wd-rich-text-node.vue`，不在通用的 `wd-xxx/wd-xxx.vue` 路径下，因此 easycom 与 Vite resolver 都增加了 `wd-rich-text-node` 的精确映射。Wot 组件类型由 `@wot-ui/ui/global` 提供，`vue-tsc` 会校验模板中的组件属性；例如给 `wd-button` 传入非法 `type` 会直接报类型错误。

`resolve.alias` 还通过正则把 `@wot-ui/ui/*` 前缀映射到宿主根 `node_modules`：这样 `@abp/components` 中的 render 函数引用 Wot SFC 时与宿主页面共享同一份文件，避免微信小程序分包优化根据子包局部 `node_modules` 路径生成非法的相对 `chunkFileNames`。

### HMR 与子包源码

```text
packages/core/src/lib/*.ts ──Vite dev 源码 alias──┐
src/**/*.vue ──Vite Vue HMR──────────────────────┴──> H5 Vite dev server
```

- `vite.config.ts` 扫描 `packages/*/package.json`：开发服务器（Vite `command === 'serve'`）把所有 `@abp/*` 包映射到 `packages/<name>/src/public-api.ts`，生产 build 仍映射到 `packages/<name>/dist/public-api.js`；两种入口都放入 `optimizeDeps.exclude`，避免预构建缓存遮蔽新导出；
- `dev:h5` / `dev:app` / `dev:mp-weixin` 只启动 uni 开发监听，不再执行 `pnpm build:packages` 或 `concurrently` / tsc watch；编辑 `packages/*/src` 会直接进入 Vite / uni watch。H5 下非 Vue 的包模块更新通常由 Vite 自动整页刷新，Vue 页面仍走组件级 HMR；
- `server.watch.ignored` 忽略 `.tmp`、coverage 与 `packages/*/dist`；开发模式不使用 dist，手动构建不会触发重复更新；
- tsyringe 同时提供 CJS 与 ESM，Vite 和 Vitest 都把它别名到 `dist/esm2015/index.js` 并加入 dedupe，保证 `@injectable()` 元数据与容器读取的是同一份记录；`@alova/adapter-uniapp` 同样指向其 ESM 构建；
- Vite 5.2 使用的 esbuild 0.20.2 不生成 `design:paramtypes`；当前宿主与所有 pack 的 `@injectable()` 构造函数都显式使用 `@inject(...)` / `@injectAll(...)`，所以开发源码模式能正确解析依赖。新增注入类时必须继续使用显式令牌，不应依赖构造函数类型的隐式元数据；生产构建与 typecheck 仍由 tsc 生成完整元数据；
- 真实无头浏览器验证：在未执行子包构建或 tsc watch 的情况下启动 `pnpm dev:h5`，临时修改 `packages/theme/src/lib/styles/light.ts` 的浅色背景色，页面颜色直接更新为测试值；恢复源码后颜色自动恢复，Vite 日志记录 `page reload packages/theme/src/lib/styles/light.ts`，控制台无运行时异常。

### Wot 主题、UnoCSS 与 `App.ku.vue`

- `packages/theme/src/lib/styles/light.ts` 与 `dark.ts` 分别声明 `ConfigProviderThemeVars` 对象：主题色不覆盖 `primary*`，直接使用 Wot UI 默认主色；仅配置暖白 / 深墨绿的中性表面与文字色；`styles/index.ts` 汇总为 `themeVarsByMode`；
- `packages/theme/src/lib/theme-store.ts` 的 `createThemeStore()` 维护应用级共享主题：初始偏好为 `system`，统一通过 `uni.getSystemInfoSync().theme` 与 `uni.onThemeChange` 跟随系统，不区分平台，也不使用 `window` 特性或 `#ifdef H5`；`setThemePreference()` 把 `light` / `dark` / `system` 写入 `abp.theme`，显式浅色 / 深色优先于系统主题；状态与副作用都封装在工厂闭包里，核心容器通过 `provideAbpTheme()` 注册唯一实例；
- `App.ku.vue` 只调用一次 `useTheme()`（来自 `@abp/theme`）：`<wd-config-provider :theme="theme" :theme-vars="themeVars"><KuRootView /></wd-config-provider>`，替代了之前的自定义全局状态条；`App.vue` 已移除 `<style>` 块，`main.ts` 引入 `@wot-ui/ui/styles/theme/index.scss` 以加载 Wot 主题基础变量；
- 页面样式规则：除 `@abp/theme` 中的主题配置外不手写 CSS，页面 `<style>` 与 UnoCSS 工具类均禁止使用，统一使用 Wot 组件；确实需要定制样式的复杂页面必须先确认；
- UnoCSS 插件、依赖和 `uno.config.ts` 保留，当前页面不再使用其工具类：`presetUni`、`presetIcons` + `FileSystemIconLoader('./src/static/abp-icons')`、`presetLegacyCompat`、directive / variant group transformer、品牌色与安全区工具类仍可用于后续经确认的页面；图标集合名 `abp-icons`，`mark.svg` 对应 `i-abp-icons-mark`（列入 safelist）；
- 首页、待办页面只通过一个 `<view>` 显示 `usePagePath()` 的当前路由；消息页由 Wot `wd-drop-menu-item`、`wd-card`、`wd-text`、`wd-tag`、`wd-row`、`wd-loading`、`wd-empty` 与 `wd-pagination` 组成，仅通过内联 `flex` / 高度样式实现固定视口与内部 `scroll-view`，不使用 `<style>` 块或 UnoCSS；个人中心、个人资料页与登录页也全部由 Wot 组件组成。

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
- Oxlint 0 warning / 0 error（318 个受检文件，223 条规则）；
- `vue-tsc` 与测试 `tsc` 类型检查通过；
- Vitest：73 个测试文件、194 个用例全部通过；主应用 26 个用例中 5 个覆盖 401 刷新重试、重试再次 401 跳登录、刷新失败、并发 401 单次刷新与拦截器注册顺序，9 个覆盖更新包 level / URL 交叉校验、相对 URL 拼接与文件名生成，7 个覆盖 App 下载进度、下载失败、APK / WGT 安装与重启行为，5 个覆盖 H5 `uni.downloadFile` 下载进度、失败处理与浏览器保存；`@abp/setting-management` 的 2 个测试文件、3 个用例覆盖 `AbpTimezoneSettingService` 五个接口、编码查询参数、无请求体与 `provideAbpSettingManagement()` 注册；`@abp/platform` 的 13 个测试文件、15 个用例按服务覆盖 73 个 HTTP action 的路径 / 参数 / 上传下载，并验证 Provider 的模块、Token 与服务单例；`@abp/notifications` 的 11 个测试文件、23 个用例覆盖 27 个 HTTP action 的路径 / 方法 / 参数、Provider 的模块 / Token / 服务单例，以及通知本地化序列化、默认未读筛选、分页排序、并发竞态、错误状态、HTML / Markdown 内容解析、已读标记与订阅管理；其中 `@abp/oauth` 的 21 个用例覆盖 AbpStorage `StateStore` 注入 / 前缀隔离、配置映射、UserManager 委托与响应式状态、Bearer 拦截器、模块注册与依赖关系；`@abp/account` 的 11 个用例按目录放在各自服务、模型和 provider 旁（Account/Profile/LinkUser/Claim/SecurityLog/Passkey/AuthWrapper/TenantBox/ManageProfileState/AccountOptions/provideAbpAccount），覆盖 57 个 HTTP action 的路径 / 方法映射、token / provider 注册、账户选项与 account-core 状态服务；`@abp/theme` 的 6 个用例覆盖 `createThemeStore()` 的偏好持久化、系统主题回调、工厂实例隔离、`provideAbpTheme()` 单例注册，以及 `useViewportScale()` 的手机 / 平板缩放、窗口尺寸监听与卸载清理；`@abp/i18n` 的 1 个用例覆盖 `Ux` 资源经 vue-i18n 的 `t` / `t$` 中英文切换、`configState.localization` 动态 merge ABP 资源、`currentLanguage` 与 `uni.setLocale()` 同步；`@abp/core` 覆盖 uni.downloadFile 响应归一化；
- H5、App、微信小程序生产构建均成功；
- 三端 `pages.json` 均以 `pages/home/index/index` 为 home；四个 tabBar 页面位于 `pages/home/{index,todo,message,mine}/index`，登录页为 `pages/public/login/index`，设置页为 `pages/settings/index`；
- H5 无头浏览器验证：根路径仅由 1 个 `[data-theme]` 的 `wd-config-provider` 包裹页面；首页、待办分别仅显示 `/pages/home/index/index`、`/pages/home/todo/index`；消息页已替换为通知列表，完整浏览器验证需已登录且后端 Notifications 服务可用；
- 个人中心浅色 / 深色均渲染出 4 个未设置 `title` 的 `wd-cell-group`、0 个分组标题、6 个 `wd-cell`、1 个 `wd-avatar` 与 5 个由 `@abp/components` 的 `AbpIconCell` 渲染的菜单项；游客与已登录且无头像的用户均显示本地 `default-avatar.png`，`wd-avatar` 内没有 `.wd-avatar__icon` / `.wd-icon-user`，头像与内部图片的中心均为 `(40, 84)` 且宽高均为 `56px`；菜单图标使用 `wd-cell__prefix` 类，浅色 / 深色下计算得到的右侧间距均为 `12px`，语义色分别为蓝 / 绿 / 橙 / 红 / 蓝并随主题变化；通过 `prefers-color-scheme: dark` 切换后 `theme` 变为 `dark`，`wd-cell` / `wd-cell-group` 背景从 `rgb(255, 253, 249)` 切换为 `rgb(20, 33, 28)`，切回后恢复浅色；
- 全局主题：`wd-config-provider` 根节点背景、文字颜色随主题变化（浅色根背景 `rgb(244, 241, 234)` → 深色 `rgb(12, 23, 20)`，页面无额外纵向溢出）；原生导航栏背景与前景色随主题更新；`@abp/theme` 只由 `App.ku.vue` 的 `useTheme()` 订阅，设置页通过 `useThemePreference()` 读写状态；系统切到深色后从设置页返回缓存的个人中心，导航栏背景变为 `rgb(12, 23, 20)`、tabBar 背景变为 `rgb(20, 33, 28)`，tabBar 选中文字从浅色 `rgb(20, 108, 91)` 切换为深色 `rgb(174, 209, 202)`，系统切回浅色后恢复；浏览器控制台无报错；
- 设置页在路由白名单内，游客可从“我的 → 设置”进入；`wd-picker` 只有“浅色 / 深色 / 跟随系统”三项；选择深色并确定后，`wd-dialog` 确认框点击“取消”不改变主题，点击“确认切换”后主题立即生效并持久化到 `abp.theme`，刷新后仍保持；选择“跟随系统”后系统浅色 / 深色变化会实时更新主题、全局背景、导航栏与 tabBar；显式选择浅色时系统切到深色仍保持浅色；SSO 登录、回调与刷新恢复会话在登录页移动后继续通过，浏览器控制台无报错；
- 多语言切换验证：`localization.languages` 返回 `简体中文` / `English`；设置页语言 picker 正确展示选项，选择 English 后发出 `GET /api/abp/application-localization?cultureName=en&onlyDynamics=false`，navbar 标题、tabBar（`Home` / `Todo` / `Messages` / `Mine`）与页面内容切换英文，vue-i18n locale、`AbpSessionState` 语言与 `uni.getLocale()` 均为 `en`；刷新后仍保持英文且标题为 `Settings`，主题 picker 仍可正常打开；
- 启动本地化去重验证：刷新页面时默认会话只发出 1 次 `GET /api/abp/application-localization?cultureName=zh-Hans&onlyDynamics=false`；`abp.session.language=en` 时只发出 1 次 `?cultureName=en&onlyDynamics=false` 且页面标题为 `Settings`，控制台无报错；登录后的 `refreshAppState` 也只发出一次 localization 请求；
- 新 Wot 登录页背景无自定义 CSS，点击“使用 SSO 登录”后进入本地认证中心，测试账号登录、回调、刷新会话恢复均通过；个人中心显示 `test1` 与“个人中心”，浏览器控制台无报错；
- 配置与本地化刷新网络验证：应用启动发出 `GET /api/abp/application-localization?cultureName=zh-Hans&onlyDynamics=false`；SSO 回调成功后发出 `GET /api/abp/application-configuration?includeLocalizationResources=false`（并按其当前文化重新加载 localization），随后进入首页，控制台无报错；
- wd-navbar / vue-i18n 集成验证：`pages.json` 的 `globalStyle.navigationStyle` 为 `custom`，所有 11 个页面各渲染 1 个 `wd-navbar` 且无 `.uni-page-head`；首页 / 待办 / 消息 / 我的标题来自 `t('tabbar.*')`，设置 / 个人资料 / 登录页标题分别为“设置”“个人资料”“SSO 登录”，更换手机号 / 选择国家/地区 / 验证手机号 / 更换邮件地址标题分别为“更换手机号”“选择国家/地区”“验证手机号”“更换邮件地址”；设置与个人资料等子页的返回箭头可返回“我的”，游客登录页返回首页；调用 `setLanguage('en')` 后标题与 tabBar 同步切换为 `Home` / `Todo` / `Messages` / `Mine`，控制台无报错；单测覆盖 `t` / `t$` 与 `configState.localization` 动态 merge `AbpIdentity::UserName`；
- 已登录个人中心进入 `/pages/home/mine/profile/index`；网络记录验证状态为空时首次加载并行发起 `GET /api/account/my-profile` 与 `GET /api/account/my-profile/picture`，将资料与下载头像的 `tempFilePath` 合并写入 `AbpManageProfileState.profile`；个人中心已缓存头像后点击“个人中心”进入资料页不再发起资料请求；刷新页面使状态清空后会再次并行请求两个接口，资料与头像仍正确加载；个人资料页 6 个 Cell 依次为头像、用户名、电子邮件、手机号码、姓氏、名称，数据为 `test1` / `test1@abp.io` / 其余“未设置”；头像 Cell 右侧有 40×40 的 `wd-avatar` 与唯一 right 箭头，`test1` 无头像文件时回落默认头像，浅色 / 深色主题及 OAuth 会话恢复通过，控制台无报错；
- 个人资料编辑验证：右上角“编辑”进入编辑态并渲染 3 个 `wd-input`（用户名、姓氏、名称），电子邮件与手机号 Cell 只展示当前值且不是输入框；将 `Abp.Identity.User.IsUserNameUpdateEnabled` 动态设为 `False` 时用户名输入框禁用、其余字段仍可编辑；保存时调用 `AbpProfileService.update()`，payload 包含 `userName` / `email` / `phoneNumber` / `surname` / `name` / `concurrencyStamp`，其中 `email`、`phoneNumber` 回传当前资料值，返回后更新 `AbpManageProfileState`、退出编辑并显示“保存成功”与最新资料；
- 头像变更验证：点击头像 Cell 调起 `uni.chooseImage`，确认后渲染 `wd-img-cropper`；裁剪确认向 `AbpProfileService.changePicture()` 传入 H5 `canvasToTempFilePath` 返回的 `data:image/png;base64,...` 路径（uni.uploadFile 的 urlToFile 支持 data URL），随后 `loadProfile(true)` 将新头像写入 `AbpManageProfileState`，页面头像 src 更新并显示“头像更新成功”；
- 手机号独立设置验证（H5 无头浏览器，模拟资料状态与 `AbpProfileService`）：个人资料页 6 个 Cell 仍为头像、用户名、电子邮件、手机号码、姓氏、名称，手机号 Cell 带 right 箭头且点击进入 `/pages/home/mine/profile/phone/index`；更换手机号页默认国家/地区“中国大陆”与 `+86`，空手机号点击“下一步”提示“请输入手机号”且不跳转；点击国家/地区进入字母索引页（`wd-index-bar` 可见高度 385px、55 条国家/地区数据）；当前语言为 `zh-Hans` 时按 `nameZh` 拼音排序并显示拼音首字母索引（A/B/D/E/F/G/H/J/L/M/N/P/R/S/T/W/X/Y/Z，A 组首项为阿根廷、末项为奥地利），将语言切换为 `en-US` 后列表立即按 `nameEn` 排序并切换为英文首字母索引（A–Z 含 C/I/U/V），再切回 `zh-Hans` 恢复拼音顺序；选择“中国香港”返回后显示 `+852`；输入 `91234567` 进入验证页，第一行只读手机号与 `+852`、第二行验证码输入框 suffix 为“获取验证码”；点击发码调用 `sendChangePhoneNumberCode({ newPhoneNumber: '+85291234567' })`，按钮显示 `60s` 并在约 1.3 秒后变为 `59s` 且处于禁用态；空验证码被拦截；输入 `123456` 点击“确认更换”调用 `changePhoneNumber({ newPhoneNumber: '+85291234567', code: '123456' })`，成功后 `AbpManageProfileState.phoneNumber` 更新为 `+85291234567`、提示“手机号更换成功”并返回个人资料页显示新号码；重新编辑资料保存时 payload 仍携带该手机号；整页刷新验证页时从 `dialCode` / `phoneNumber` 查询参数恢复 `+86` 与 `13800138000`；浏览器控制台无报错；
- 邮件地址独立设置验证（H5 无头浏览器，模拟资料状态与 `AbpProfileService`）：`Abp.Identity.User.IsEmailUpdateEnabled` 为 `true` 时个人资料页电子邮件 Cell 带 right 箭头并点击进入 `/pages/home/mine/profile/email/index`，为 `false` 时箭头消失（当前本地后端配置为 `false`，验证时在浏览器注入该设置）；更换邮件地址页标题为“更换邮件地址”，渲染 2 个 `wd-input`（新邮件地址 text、验证码 number），验证码 suffix 为“获取验证码”；空邮件地址与格式错误分别提示“电子邮件不能为空”“邮件地址格式不正确”，均不调用接口；输入 `new-test1@abp.io` 发送验证码调用 `sendChangeEmailCode({ newEmail: 'new-test1@abp.io' })`，按钮显示 `60s` 并在约 1.3 秒后变为 `59s` 且禁用；空验证码被拦截；输入 `123456` 点击“确认更换”调用 `changeEmail({ newEmail: 'new-test1@abp.io', code: '123456' })`，成功后 `AbpManageProfileState.email` 更新、提示“邮件地址更换成功”并返回个人资料页显示新邮件地址；重新编辑资料保存时 payload 仍携带新 `email` 与当前 `phoneNumber`；浏览器控制台无报错；
- HTTP 异常传播真实验证：使用 `test1` 交互式 SSO 登录后，在同一分钟内向同一新邮箱连续调用两次 `AbpProfileService.sendChangeEmailCode`；第一次成功，第二次后端返回 `_AbpWrapResult: true`、限流 code `01101`、message“请勿重复发送邮件,在 60 秒 后再试!”与 `Retry-After: 60` 等响应头，调用方捕获到原实例 `AbpBusinessError`（`response.statusCode=200`、`errorData.PolicyName=SendEmailCode`、`errorData.RetryAfterSeconds=59`），`AbpHttpErrorReporterService.lastError` 与捕获对象为同一实例；回归测试覆盖普通拦截器异常、`AbpBusinessError`（含限流载荷）与 `AbpRemoteError`（429）的原样传播；
- `@abp/account` 共 6 个代理、57 个 action（17 + 20 + 8 + 2 + 3 + 7），测试逐一断言了所有 action 的 HTTP 方法与路由；`AbpIdentityUserDto` 补齐 `accessFailedCount` / `entityVersion` / `lastPasswordChangeTime`，passkey 7 个 action 按 HttpApi 源码补齐，没有 DOM/WebAuthn 浏览器调用；
- `pnpm test:oauth:integration` 仍需先启动外部 `oidc-mock-server`，默认 `pnpm check` 只执行 69 个单元测试文件。

## 已知边界

- 当前包含 `@abp/account`、`@abp/components`、`@abp/core`、独立 `@abp/oauth`、`@abp/platform`、`@abp/notifications`、`@abp/setting-management`、`@abp/theme` 与 `@abp/i18n` 九个 pack；`@abp/platform` 提供 Platform 的 12 个控制器的 HTTP 代理；`@abp/notifications` 提供 Notifications 的 6 个控制器的 HTTP 代理；`@abp/setting-management` 提供时区设置 HTTP 代理；`@abp/theme` 统一封装 Wot 主题变量、系统主题监听、原生导航栏 / tabBar 同步与设置页偏好控制；主应用封装 Ux 资源与 `vue-i18n` 初始化；`@abp/i18n` 提供注入式适配并监听配置本地化动态 merge ABP 资源；`@abp/account` 的 HTTP/状态范围与 DOM 排除清单见包内 README；`@abp/components` 目前提供 `AbpIconCell` 等可复用 Wot 组件；OAuth 聚焦 oidc-client-ts 在 H5 / WebView 的授权码（PKCE）与 token 管理。宿主提供 SSO 登录页、个人中心用户卡片与 `navigateTo` / `redirectTo` 路由拦截器；包级 AuthGuard、PipeToLogin、SSO impersonation 及 App 原生 / 微信小程序的自定义 navigator 尚未移植；当前仅实现 SSO 登录，暂未提供退出登录与其他登录方式；
- Angular / Web 专属能力（组件、指令、管道、路由、DOM、SSR 等）按边界未移植，完整清单见 core README；
- 当前九个 pack 均为 `private: true`；要发布到 npm 时需确认 scope、补充/调整 `repository` 与 `publishConfig` 后再移除 private；
- 默认 `UniStorageService`（`AbpStorage`）不是加密存储，OAuth token 会以字符串保存在 uni 同步存储中；生产环境应替换为安全存储并验证多用户共享设备场景；
- App / 小程序没有浏览器式 HMR，依赖 CLI watch 重建；
- `manifest.config.ts` 内的 AppID、API 域名是占位 / 演示值，正式发布前必须替换。
- 更换手机号的国家/地区数据是 `phone/countries.ts` 中内置的 55 个常见国家/地区静态列表，每个条目包含中文名、英文名与按音节分隔的拼音排序键（供 `zh` 开头语言按 `nameZh` 排序）；验证码输入限制 6 位；如果业务需要全球完整区号或自定义校验规则，应替换该数据源并补充对应校验。
