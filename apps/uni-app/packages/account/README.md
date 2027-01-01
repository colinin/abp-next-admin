# @abp/account

## 模块作用

`@abp/account` 为 uni-app 提供 ABP 账户模块的 HTTP 代理、当前用户资料状态、身份关联、验证码、Passkey 和无 DOM 账户服务。

## 能力

- 账户 HTTP 代理：共 6 个服务、57 个 action，统一使用 `apiName: 'AbpAccount'`；
- 账户注册、找回密码、邮箱/手机验证码、双因素提供者与动态 claims 刷新；
- 当前用户资料、会话、头像上传下载、密码、邮箱、手机号、认证器与恢复码管理；
- 账户关联用户、链接 token 生成与验证；
- 我的声明、我的安全日志、Identity User Passkey 管理；
- 无 DOM 服务：`AbpAuthWrapperService`、`AbpTenantBoxService`、`AbpManageProfileStateService`；
- 认证契约：`AbpAuthService` / `ABP_AUTH_SERVICE`，提供初始化登录流程与用户名密码登录能力，由具体认证模块实现；
- `AbpLogin`：通用登录组件，挂载时调用 `ABP_AUTH_SERVICE.init()`；密码模式显示用户名/密码表单，SSO 模式展示跳转状态；
- 组合式函数：`useProfile()`，负责资料加载、头像缓存、默认头像与错误状态；
- 账户配置选项、Token 与 DTO，包括显式以 `string` 作为主键的 `AbpIdentityUserDto`。

| 服务 / Token                                                  | 能力范围                                       | Action 数 |
| ------------------------------------------------------------- | ---------------------------------------------- | --------- |
| `AbpAccountService` / `ABP_ACCOUNT`                           | 注册、找回密码、验证码、双因素、DynamicClaims  | 17        |
| `AbpProfileService` / `ABP_PROFILE`                           | 资料、会话、头像、密码、邮箱、手机号、安全设置 | 20        |
| `AbpIdentityLinkUserService` / `ABP_IDENTITY_LINK_USER`       | 账户关联与链接 token                           | 8         |
| `AbpMyClaimService` / `ABP_MY_CLAIM`                          | 我的声明状态与重置                             | 2         |
| `AbpMySecurityLogService` / `ABP_MY_SECURITY_LOG`             | 安全日志列表、详情、删除                       | 3         |
| `AbpIdentityUserPasskeyService` / `ABP_IDENTITY_USER_PASSKEY` | Passkey 查询、创建、更新、删除与注册选项       | 7         |

## 使用说明

```ts
import { createAbpApp, provideAbpCore, readEnvironment } from '@abp/core'
import { provideAbpOAuth } from '@abp/oauth'
import { ABP_PROFILE, provideAbpAccount } from '@abp/account'
import { provideAbpI18n } from '@abp/i18n'

const app = createAbpApp(
  provideAbpCore({ environment: readEnvironment() }),
  provideAbpI18n({ i18n }),
  provideAbpOAuth({ settings: { loadUserInfo: true } }),
  provideAbpAccount({ i18n, accountOptions: { redirectUrl: '/' } }),
)

const profileService = app.resolve(ABP_PROFILE)
const profile = await profileService.get()
```

页面中读取或刷新资料：

```ts
import { useProfile } from '@abp/account'
import defaultAvatar from '@img/default-avatar.png'

const { profile, avatarUrl, loading, loadProfile } = useProfile(defaultAvatar)
```

服务 Token 也可通过 `@abp/core` 的 `container.resolve()` 获取；头像上传使用 `changePicture(filePath)`，头像下载使用 `getPicture()`。

## 测试方法

```powershell
pnpm test
pnpm exec vitest run packages/account
pnpm check
```

## 构建方法

```powershell
pnpm build:packages
```

构建入口为 `src/public-api.ts`，输出为 `dist/public-api.js` 与类型声明。
