# @abp/account

账户模块的 uni-app 移植包，合并 Angular `@abp/ng.account` 与 `@abp/ng.account.core` 中
与 DOM 无关的逻辑，并按 `aspnet-core/modules/account`（ABP 10.7）补齐 HTTP 接口。

## 使用

```ts
import { createAbpApp, provideAbpCore, readEnvironment } from '@abp/core'
import { provideAbpOAuth } from '@abp/oauth'
import { ABP_PROFILE, provideAbpAccount } from '@abp/account'

const app = createAbpApp(
  provideAbpCore({ environment: readEnvironment() }),
  provideAbpOAuth({ settings: { loadUserInfo: true } }),
  provideAbpAccount({ redirectUrl: '/' }),
)

const profile = await app.resolve(ABP_PROFILE).get()
```

宿主 `src/kernel.ts` 已按此顺序组合；具体对象也可以直接 `container.resolve(类名)` 获取。

## HTTP 代理

所有代理通过 `@abp/core` 的 `ABP_HTTP` 发起请求，`apiName` 为 `AbpAccount`，
使用现有的结果解包、RemoteServiceError 与 OAuth Bearer 拦截器。共覆盖 57 个 HTTP action：

| 服务 / Token                                                  | 覆盖范围                                                            | 方法                                                                                                                                                                                                                                                                                                                                                                                                |
| ------------------------------------------------------------- | ------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `AbpAccountService` / `ABP_ACCOUNT`                           | Volo Account、LINGYUN 注册/恢复/邮箱手机验证码、DynamicClaims（17） | `register`、`sendPasswordResetCode`、`verifyPasswordResetToken`、`resetPassword`、`wechatRegister`、`phoneRegister`、`phoneResetPassword`、`sendPhoneSigninCode`、`sendEmailRegisterCode`、`verifyEmailRegisterCode`、`sendEmailSigninCode`、`sendEmailConfirmLink`、`confirmEmail`、`sendPhoneRegisterCode`、`sendPhonePasswordResetCode`、`getTwoFactorProviders`、`refreshDynamicClaims`         |
| `AbpProfileService` / `ABP_PROFILE`                           | Volo Profile、MyProfile、头像（20）                                 | `get`、`update`、`changePassword`、`getSessions`、`revokeSession`、`getTwoFactorEnabled`、`changeTwoFactorEnabled`、`sendChangePhoneNumberCode`、`changePhoneNumber`、`sendChangeEmailCode`、`changeEmail`、`sendEmailConfirmLink`、`confirmEmail`、`getAuthenticator`、`verifyAuthenticatorCode`、`resetAuthenticator`、`getRecoveryCodeCount`、`resetRecoveryCode`、`changePicture`、`getPicture` |
| `AbpIdentityLinkUserService` / `ABP_IDENTITY_LINK_USER`       | LinkUser（8）                                                       | `generateLinkLoginToken`、`generateLinkToken`、`getList`、`link`、`unlink`、`verifyLinkUser`、`verifyLinkLoginToken`、`verifyLinkToken`                                                                                                                                                                                                                                                             |
| `AbpMyClaimService` / `ABP_MY_CLAIM`                          | MyClaim（2）                                                        | `getState`、`reset`                                                                                                                                                                                                                                                                                                                                                                                 |
| `AbpMySecurityLogService` / `ABP_MY_SECURITY_LOG`             | MySecurityLog（3）                                                  | `getList`、`get`、`delete`                                                                                                                                                                                                                                                                                                                                                                          |
| `AbpIdentityUserPasskeyService` / `ABP_IDENTITY_USER_PASSKEY` | passkey 管理（7）                                                   | `getList`、`get`、`create`、`update`、`delete`、`getCreationOptions`、`register`                                                                                                                                                                                                                                                                                                                    |

### 相比 Angular 11 的接口补充

- `AbpAccountService.verifyPasswordResetToken` 与 DynamicClaims refresh 是 Volo.Backend 当前已有、Angular 11 proxy 没有的接口。
- `AbpIdentityUserDto` 增加 `accessFailedCount`、`entityVersion`、`lastPasswordChangeTime`。
- 补齐 `LINGYUN.Abp.Account.HttpApi` 的 Account、MyProfile、IdentityLinkUser、MyClaim、MySecurityLog 与 IdentityUserPasskey 全部 action；后端的 C# ClientProxy 也没有 passkey，本包以 HttpApi 源码为准纳入。
- `sendChangeEmailCode` / `changeEmail` 对应 MyProfile 的发送邮件变更验证码与更换邮件地址接口，请求体分别为 `{ newEmail }` 与 `{ newEmail, code }`。
- `changePicture(filePath, fieldName?)` 使用 uni-app 的 upload 适配能力；`getPicture()` 使用 download 适配能力并返回 `AbpRemoteDownloadedFile`（`tempFilePath` + `statusCode`），不创建 Blob URL、不依赖 DOM。

### 刻意不迁移的内容

- Angular components、templates、forms、Routes/Router、guards、resolvers、extensible form contributors、i18n pipe 与样式。
- `AuthWrapperService` 的 `ActivatedRoute`/route-tree 可见性；`TenantBoxService` 的 modal、toast 等 UI 状态。
- Host Web 路由（`AbpAccountWebModule` / 浏览器流程）：`/api/account/login`、`logout`、`check-password`、external-logins、QR code login、WorkWeixin OAuth bind、captcha 与 WebAuthn 的 `navigator.credentials`/passkey login 浏览器流程。这些不属于模块 HttpApi.Client 的稳定 API，宿主登录仍使用 OIDC。
- passkey 管理只处理 HTTP 的 options/credential JSON，不封装浏览器的 WebAuthn/DOM API。

## account-core 的无 DOM 服务

| 服务                                                        | 说明                                                                                                                                                                                                              |
| ----------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `AbpAuthWrapperService` / `ABP_AUTH_WRAPPER`                | 保留 `isMultiTenancyEnabled$` 与 `enableLocalLogin$`（`Abp.Account.EnableLocalLogin` 不为大小写不敏感的 `false` 时为 true），不访问 Angular route。                                                               |
| `AbpTenantBoxService` / `ABP_TENANT_BOX`                    | `currentTenant$` 与 `switchTenant(name?)`：按名称调用核心租户查询并写入 session；空名称清除租户并刷新应用配置。无 modal/toast 状态。                                                                              |
| `AbpManageProfileStateService` / `ABP_MANAGE_PROFILE_STATE` | `getProfile()`、`getProfile$()`、`setProfile()`、`clear()`、`onChange()`；`getProfile$()` 返回 Vue `ComputedRef`，替代 Angular/RxJS Observable。profile 类型为扩展了 `avatar?: string` 的 `AbpManageProfileDto`。 |

`useProfile(defaultAvatar)` 也从本包导出，统一提供 `profile`、`loading`、`avatarUrl`、`loadProfile()` 与 `handleAvatarError()`：优先使用 `AbpManageProfileStateService` 已缓存的 `profile.avatar`；只有头像不存在时才并行调用 `AbpProfileService.get()` 与 `AbpProfileService.getPicture()`，并把下载结果的 `tempFilePath` 写入 `profile.avatar`。字段缺失或图片加载失败时使用传入的默认头像。

配置与纯工具（来自 Angular `AccountModule` 的非 DOM 部分）：

- `AbpAccountOptions` / `AccountConfigOptions`：`redirectUrl`、`isPersonalSettingsChangedConfirmationActive`；不包含 `editFormPropContributors`。
- Token：`ABP_ACCOUNT_CONFIG_OPTIONS`、`ABP_ACCOUNT_OPTIONS`（默认补齐后的值）、`ABP_RE_LOGIN_CONFIRMATION`。
- `accountConfigOptionsFactory()` 与 `getRedirectUrl(returnUrl?, options?)`（替代接收 Angular Injector/ActivatedRoute 的旧 helper，路由 query 由宿主读取后传入）。

## DTO

`src/lib/models` 按 account/profile、linked user、claim、security log、passkey 分组导出 TypeScript 接口；
通用 `ExtensibleObject`、`ListResultDto<T>`、`PagedResultDto<T>`、
`PagedAndSortedResultRequestDto` 等基础类型来自 `@abp/core` 的 `models/abp.models.ts`；
`AbpIdentityUserDto` 保留在本包目录并显式继承
`ExtensibleFullAuditedEntityDto<string>`。所有接口只描述 JSON 数据，不包含 Angular 类型或 DOM 类型。

## 构建

```powershell
pnpm build:packages # tsc -b packages，输入 packages/account/src，输出 packages/account/dist
pnpm test           # 本包测试与各服务同目录：services/*.spec.ts、models/*.spec.ts、providers/*.spec.ts
```
