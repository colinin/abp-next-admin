# ABP

## 模块作用

`apps/uni-app` 是基于 uni-app Vue 3 的 ABP 跨端宿主应用，面向 H5、App 与微信小程序。
它负责提供应用壳层、页面、路由与主题，并组合各 `@abp/*` 子包完成认证、账户、身份管理、表单验证、消息通知、平台能力与设置管理。
宿主源码、页面与静态资源位于 `app/src`，工作区子包位于 `packages/*`，构建配置保留在 `apps/uni-app` 根目录。

## 能力

- OIDC Authorization Code + PKCE 的 SSO 登录、会话恢复与登录回调；
- 路由拦截：未登录访问受限页面自动跳转登录页，HTTP 401 自动刷新 token 并重试；
- 路由服务：主应用实现并注册 `ABP_ROUTER`，封装 `navigateTo`、`redirectTo` 与 `goHome`；
- 导航栏：除首页四个 tabBar 页面外，页面统一使用 `@abp/components` 的 `AbpNavbar`，通过 `ABP_ROUTER.navigateBack()` 处理返回；
- 四个 tabBar 页面：首页、待办、消息、我的；首页包含平台横幅、常用菜单收藏和三级菜单入口；
- 个人中心与资料管理：资料编辑、头像裁剪上传、手机号与邮箱更换；
- 登录页：直接使用 `@abp/account` 的 `AbpLogin`，根据 `VITE_OAUTH_RESPONSE_TYPE` 展示密码登录表单或跳转 SSO；
- 消息中心：通过 `uni.connectSocket` 接收 SignalR 即时通知并使用 `wd-dialog` 弹出提示；通知列表支持已读/未读筛选、排序、分页、详情对话框、HTML/Markdown 富文本展示和点击标记已读；
- 消息订阅管理：按通知渠道与通知分组切换订阅；
- 身份管理 HTTP 代理：用户、角色、声明类型、会话、用户查找、用户集成与组织单元；
- 用户管理页（H5/App，微信小程序暂不支持）：通过 `useAbpCrudComponent` 返回的 `[组件, crudApi]` 使用内置搜索、排序、列表、分页、表单弹窗和条目操作，支持用户搜索、分页、新增编辑、角色管理（支持搜索角色）、启停、锁定/解锁、重置密码和删除；
- 表单验证：`@abp/validation` 提供 `ABP_VALIDATION` / `AbpValidationService`，集中创建必填、邮箱、正则、长度和自定义规则，并生成 Wot UI `wd-form` 使用的 schema；用户编辑弹窗通过该服务校验；
- 本地化：宿主 Ux 文案位于 `app/src/locale`，components 通用 CRUD 文案由 `@abp/components` 内置并由 `provideAbpComponents({ i18n })` 合并，identity 用户管理专属文案由 `@abp/identity` 内置并由 `provideAbpIdentity({ i18n })` 合并，validation 校验文案由 `@abp/validation` 内置并由 `provideAbpValidation({ i18n })` 合并；
- 设置页：主题与主题色、语言、时区与通知入口；主题支持浅色、深色、跟随系统；
- 关于与更新：版本检查、APK/WGT 下载与安装；
- 组合 `@abp/core`、`@abp/i18n`、`@abp/validation`、`@abp/components`、`@abp/realtime`、`@abp/account`、`@abp/identity`、`@abp/oauth`、`@abp/platform`、`@abp/notifications`、`@abp/setting-management`、`@abp/theme` 十二个内置子包。

## 使用说明

环境要求：Node.js `^22.22.2 || ^24.15.0 || >=26.0.0`，pnpm `>= 11`。

```powershell
cd apps/uni-app
pnpm install
pnpm dev:h5
```

默认 H5 地址为 `http://localhost:5173/`。联调前启动 ABP 后端（默认 `http://localhost:30000`），并在 `.env` 配置 `VITE_API_DEFAULT_URL`、`VITE_OAUTH_ISSUER`、`VITE_OAUTH_CLIENT_ID`、`VITE_OAUTH_REDIRECT_URI` 等变量。

即时通知默认从 `apis.Notifications` 读取服务地址并连接 `/signalr-hubs/notifications`，通过 `access_token` 查询参数认证；后端需在 `SignalR:MapPath` 中包含 `notifications`。

开发命令：

```powershell
pnpm dev:h5
pnpm dev:app
pnpm dev:mp-weixin
```

主要页面：

| 页面     | 路径                                  |
| -------- | ------------------------------------- |
| 首页     | `/pages/home/index/index`             |
| 待办     | `/pages/home/todo/index`              |
| 消息     | `/pages/home/message/index`           |
| 我的     | `/pages/home/mine/index`              |
| 个人资料 | `/pages/home/mine/profile/index`      |
| 设置     | `/pages/settings/index`               |
| 通知订阅 | `/pages/settings/notifications/index` |
| 用户管理 | `/sub-pages/identity/users/index`     |
| 登录     | `/pages/public/login/index`           |
| 关于     | `/pages/public/about/index`           |

## 测试方法

```powershell
pnpm test
pnpm test:watch
pnpm check
```

OAuth 真实授权码 + PKCE 集成测试需要先启动 `oidc-mock-server`，默认地址为 `http://localhost:4011`：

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
```

`pnpm build` 依次构建 H5、App 与微信小程序；产物分别输出到 `dist/h5`、`dist/app`、`dist/mp-weixin`。

生成 App 热更新 WGT 包：

```powershell
pnpm build:wgt
```

脚本会先构建 `dist/app`，再把其中的文件按根目录结构压缩为 `dist/wgt/{appid}.wgt`。WGT 用于已有 App 的资源热更新，不是独立的 APK/IPA。
