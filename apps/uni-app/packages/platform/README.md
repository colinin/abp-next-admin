# @abp/platform

## 模块作用

`@abp/platform` 是 ABP Platform 模块的 uni-app HTTP 代理包，提供数据字典、布局、菜单、消息、反馈、应用包和企业门户等控制器访问能力。

## 能力

- 共 12 个服务、73 个 HTTP action，统一使用 `apiName: 'Platform'`；
- 数据字典、全局数据字典与数据项管理；
- 反馈、反馈评论读取、反馈附件上传下载；
- 布局、菜单、当前用户菜单、角色菜单与用户收藏菜单；
- 邮件消息、短信消息的查询、发送、删除；
- 应用包查询、创建、上传/下载文件与最新版本查询；
- 企业门户管理；
- 提供 `provideAbpPlatform()`、12 个服务 Token、完整 DTO 和上传/下载适配参数；
- 使用 `ABP_HTTP` 复用结果解包、远程错误解析和 OAuth 401 刷新重试。

| 服务 / Token                                               | 能力范围         | Action 数 |
| ---------------------------------------------------------- | ---------------- | --------- |
| `AbpDataService` / `ABP_DATA`                              | 数据字典与数据项 | 11        |
| `AbpGlobalDataService` / `ABP_GLOBAL_DATA`                 | 全局数据字典     | 3         |
| `AbpFeedbackService` / `ABP_FEEDBACK`                      | 反馈管理         | 4         |
| `AbpMyFeedbackService` / `ABP_MY_FEEDBACK`                 | 我的反馈         | 1         |
| `AbpFeedbackAttachmentService` / `ABP_FEEDBACK_ATTACHMENT` | 反馈附件         | 3         |
| `AbpLayoutService` / `ABP_LAYOUT`                          | 布局管理         | 6         |
| `AbpMenuService` / `ABP_MENU`                              | 菜单管理与查询   | 15        |
| `AbpUserFavoriteMenuService` / `ABP_USER_FAVORITE_MENU`    | 用户收藏菜单     | 8         |
| `AbpEmailMessageService` / `ABP_EMAIL_MESSAGE`             | 邮件消息         | 4         |
| `AbpSmsMessageService` / `ABP_SMS_MESSAGE`                 | 短信消息         | 4         |
| `AbpPackageService` / `ABP_PACKAGE`                        | 应用包与文件     | 9         |
| `AbpEnterpriseService` / `ABP_ENTERPRISE`                  | 企业门户         | 5         |

## 使用说明

```ts
import { createAbpApp, provideAbpCore, readEnvironment } from '@abp/core'
import { ABP_FEEDBACK_ATTACHMENT, ABP_MENU, ABP_PACKAGE, provideAbpPlatform } from '@abp/platform'

const app = createAbpApp(provideAbpCore({ environment: readEnvironment() }), provideAbpPlatform())

const menus = await app.resolve(ABP_MENU).getCurrentUserMenus({ framework: 'uni-app' })
const latest = await app.resolve(ABP_PACKAGE).getLatest({ name: 'uni-app-host' })
```

上传与下载使用 uni-app 适配参数：

```ts
const attachment = app.resolve(ABP_FEEDBACK_ATTACHMENT)
await attachment.upload('/tmp/feedback.png')

const packages = app.resolve(ABP_PACKAGE)
const blob = await packages.uploadBlob('package-id', {
  filePath: '/tmp/app.zip',
  name: 'app.zip',
})
const downloaded = await packages.downloadBlob('package-id', blob.name)
```

## 测试方法

```powershell
pnpm test
pnpm exec vitest run packages/platform
pnpm check
```

## 构建方法

```powershell
pnpm build:packages
```

构建入口为 `src/public-api.ts`，输出为 `dist/public-api.js` 与类型声明。
