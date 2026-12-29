# @abp/platform

`@abp/platform` 是 ABP `Platform` 模块的 uni-app HTTP 代理包，对应后端
`aspnet-core/modules/platform/LINGYUN.Platform.HttpApi`。所有请求统一使用
`apiName: 'Platform'`，通过 `@abp/core` 的 `ABP_HTTP` 复用现有结果解包、
`RemoteServiceError` 处理与 OAuth 401 刷新重试链。

本包只负责 HTTP 访问与 IoC 注册，不包含页面、表单、路由或 UI 状态。公共菜单、
收藏菜单等数据模型可供宿主展示层直接复用。

## 能力

当前覆盖 12 个公开控制器、73 个 HTTP action：

| 服务 / Token                                               | 控制器                         | 方法                                                                                                                                                                                                                              | 数量 |
| ---------------------------------------------------------- | ------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---- |
| `AbpDataService` / `ABP_DATA`                              | `DataController`               | `create`、`createItem`、`delete`、`deleteItem`、`get`、`getByName`、`getAll`、`getList`、`move`、`update`、`updateItem`                                                                                                           | 11   |
| `AbpGlobalDataService` / `ABP_GLOBAL_DATA`                 | `GlobalDataController`         | `get`、`getByName`、`getAll`                                                                                                                                                                                                      | 3    |
| `AbpFeedbackService` / `ABP_FEEDBACK`                      | `FeedbackController`           | `create`、`delete`、`get`、`getList`                                                                                                                                                                                              | 4    |
| `AbpMyFeedbackService` / `ABP_MY_FEEDBACK`                 | `MyFeedbackController`         | `getMyFeedbacks`                                                                                                                                                                                                                  | 1    |
| `AbpFeedbackAttachmentService` / `ABP_FEEDBACK_ATTACHMENT` | `FeedbackAttachmentController` | `get`、`upload`、`delete`                                                                                                                                                                                                         | 3    |
| `AbpLayoutService` / `ABP_LAYOUT`                          | `LayoutController`             | `create`、`delete`、`get`、`getAll`、`getList`、`update`                                                                                                                                                                          | 6    |
| `AbpMenuService` / `ABP_MENU`                              | `MenuController`               | `getCurrentUserMenus`、`get`、`getAll`、`getList`、`create`、`update`、`delete`、`setUserMenus`、`setUserStartup`、`getUserMenus`、`getUserMenusByUserId`、`setRoleMenus`、`setRoleStartup`、`getRoleMenus`、`getRoleMenusByRole` | 15   |
| `AbpUserFavoriteMenuService` / `ABP_USER_FAVORITE_MENU`    | `UserFavoriteMenuController`   | `create`、`createMyFavoriteMenu`、`delete`、`deleteMyFavoriteMenu`、`getList`、`getMyFavoriteMenuList`、`update`、`updateMyFavoriteMenu`                                                                                          | 8    |
| `AbpEmailMessageService` / `ABP_EMAIL_MESSAGE`             | `EmailMessageController`       | `delete`、`get`、`getList`、`send`                                                                                                                                                                                                | 4    |
| `AbpSmsMessageService` / `ABP_SMS_MESSAGE`                 | `SmsMessageController`         | `delete`、`get`、`getList`、`send`                                                                                                                                                                                                | 4    |
| `AbpPackageService` / `ABP_PACKAGE`                        | `PackageController`            | `create`、`delete`、`uploadBlob`、`removeBlob`、`downloadBlob`、`get`、`getLatest`、`getList`、`update`                                                                                                                           | 9    |
| `AbpEnterpriseService` / `ABP_ENTERPRISE`                  | `EnterpriseController`         | `create`、`delete`、`get`、`getList`、`update`                                                                                                                                                                                    | 5    |

## 使用

```ts
import { createAbpApp, provideAbpCore, readEnvironment } from '@abp/core'
import { ABP_MENU, ABP_PACKAGE, provideAbpPlatform } from '@abp/platform'

const app = createAbpApp(provideAbpCore({ environment: readEnvironment() }), provideAbpPlatform())

const menus = await app.resolve(ABP_MENU).getCurrentUserMenus({ framework: 'uni-app' })
const latest = await app.resolve(ABP_PACKAGE).getLatest({ name: 'uni-app-host' })
```

宿主 `src/kernel.ts` 已经调用 `provideAbpPlatform()`。页面也可以从 `@abp/core`
的 `container` 直接解析具体服务类或对应 Token。

## 路由与参数约定

- 所有动态路径段都通过 `encodeURIComponent` 编码，包括 Guid、字典项名称、菜单
  名称、角色、框架与包的版本号。
- GET 列表请求使用 `params` 传递查询对象。`AbpMenuService.getUserMenus()` 是例外：
  后端的 `roles` 是 `string[]`，Alova 的 `params` 对象不会按重复 key 展开数组，
  因此该方法显式构造 `roles=a&roles=b` 查询串，保证 ASP.NET Core 模型绑定正确。
- 无请求体的 `POST`（发送邮件、短信）使用
  `http.post(url, undefined, options)`，确保 `apiName` 作为第三个参数传入。
- 收藏菜单的删除请求把 `userId`、`menuId` 放在路由中，不发送请求体；后端
  `UserFavoriteMenuRemoveInput.MenuId` 从路由绑定。
- `AbpMenuService` 的可见性遵循后端：
  - `getUserMenus(input)` → `GET /api/platform/menus/by-user`，支持传入角色数组；
  - `getUserMenusByUserId(userId, framework)` → `GET /api/platform/menus/by-user/{userId}/{framework}`；
  - `getRoleMenus(input)` → `GET /api/platform/menus/by-role`；
  - `getRoleMenusByRole(role, framework)` → `GET /api/platform/menus/by-role/{role}/{framework}`。
- `AbpPackageService.removeBlob(id, name)` 使用
  `DELETE /api/platform/packages/{id}/blob/{Name}`，下载使用同一路径加
  `requestType: 'download'`；`getLatest` 在 `version` 为空时访问
  `/latest`，否则访问 `/latest/{Version}`。
- `AbpFeedbackAttachmentService.get()` 与 `downloadBlob()` 返回
  `AbpRemoteDownloadedFile`（`tempFilePath` + `statusCode`），不创建 Blob URL、
  不访问 DOM。

## 上传适配

uni-app 通过 `uni.uploadFile` 上传，不能直接传入浏览器 `File`。

### 反馈附件

```ts
import { container } from '@abp/core'
import { ABP_FEEDBACK_ATTACHMENT } from '@abp/platform'

const attachment = container.resolve(ABP_FEEDBACK_ATTACHMENT)
const tempFile = await attachment.upload('/tmp/feedback.png')
// { name: 'file', filePath: '/tmp/feedback.png' }
// POST /api/platform/feedbacks/attachments/upload
```

`fieldName` 默认为 `file`，与后端 `FeedbackAttachmentUploadInput.File` 对应；可显式
传入其他表单字段名。上传接口返回 `FeedbackAttachmentTempFileDto`，其
`path`、`id` 可放入 `AbpFeedbackCreateDto.attachments`。

### 应用包文件

```ts
import { container } from '@abp/core'
import { ABP_PACKAGE } from '@abp/platform'

const packages = container.resolve(ABP_PACKAGE)
const blob = await packages.uploadBlob('package-id', {
  filePath: '/tmp/app.zip',
  name: 'app.zip',
  size: 1024,
  summary: 'release',
  contentType: 'application/zip',
  createdAt: '2026-01-01T00:00:00Z',
  license: 'MIT',
  authors: 'ABP',
})
```

`AbpPackageBlobUploadInput` 是跨端上传参数：`filePath` 对应后端的
`PackageBlobUploadDto.File`，其余可选字段映射到 `[FromForm]`。适配器会把小写
`name` 当作 uni-app 的文件字段名，因此后端 DTO 的 `Name` 在表单中使用大写
`Name`，避免被识别为文件字段。未提供的可选字段不会出现在 `formData` 中。

## DTO 与枚举

`src/lib/models` 按后端领域拆分。通用 DTO 基础类型统一由 `@abp/core` 的
`models/abp.models.ts` 提供，包括 `EntityDto`、`CreationAuditedEntityDto`、
`AuditedEntityDto`、`ExtensibleAuditedEntityDto`、`ListResultDto`、`PagedResultDto`、
`PagedAndSortedResultRequestDto` 与 `AbpRemoteDownloadedFile`；

- 各领域模型直接继承 core 的标准名称，本包不再维护 `common.models.ts`；
- `route.models.ts`：布局、菜单共用的 `AbpRouteDto`，`meta` 为
  `Record<string, unknown>`；
- `data.models.ts`、`feedback.models.ts`、`layout.models.ts`、`menu.models.ts`、
  `message.models.ts`、`package.models.ts`、`portal.models.ts`：对应控制器使用的
  DTO、查询 Input 与上传/列表模型；
- `AbpValueType`、`AbpFeedbackStatus`、`AbpMessageStatus`、`AbpMailPriority`、
  `AbpPackageLevel`：数值枚举，值与后端枚举保持一致；`AbpValueType.Numeic`
  保留后端拼写。

`AbpFeedbackDto.comments` 使用 `AbpFeedbackCommentDto`，仅用于读取反馈响应。后端
`IFeedbackCommentAppService` 当前没有对应 HttpApi 控制器，因此本包不提供评论
CRUD 服务。

## Token 与 Provider

```ts
import {
  ABP_PLATFORM_REMOTE_SERVICE_NAME,
  ABP_DATA,
  AbpDataService,
  provideAbpPlatform,
} from '@abp/platform'
```

`provideAbpPlatform()` 通过 `useClass` 注册全部 12 个服务类，再用 `useExisting`
把每个 Token 指向同一个单例，因此 `app.resolve(ABP_DATA)` 与
`app.resolve(AbpDataService)` 返回同一实例。`ABP_PLATFORM_REMOTE_SERVICE_NAME`
固定为 `Platform`。

## 权限与错误

本包不缓存数据、不吞掉 HTTP 错误，也不代替后端做权限判断。权限由各控制器的
`[Authorize]` 与 `PlatformPermissions` 控制，例如数据字典需要
`Platform.DataDictionary.*`，反馈需要 `Platform.Feedback.*`，菜单需要
`Platform.Menu.*`，应用包需要 `Platform.Package.*`。`PackageController` 的
`get`、`getLatest` 与 `downloadBlob` 为 `[AllowAnonymous]`，但本包仍统一使用
`apiName` 并走宿主 HTTP 链，发送 Bearer 头不会影响匿名端点。

## 不包含的范围

- `integration-api/platform/messages/email` 与
  `integration-api/platform/messages/sms` 是服务间集成接口，不面向 uni-app 客户端；
- `LINGYUN.Platform.Theme.VueVbenAdmin` 的
  `api/platform/theme/vue-vben-admin` 是 VueVbenAdmin 专属主题接口，不纳入本包；
- 页面、路由守卫、表单、菜单渲染、通知提示与本地状态管理由宿主或后续 feature 包负责。

## 测试

测试按服务拆分，每个服务一个 spec 文件，另有 Provider 注册测试：

- 12 个 `src/lib/services/*.service.spec.ts`：逐一断言 73 个 action 的 HTTP 方法、
  路由、路径编码、查询参数、请求体、无请求体 POST 的第三参数与上传/下载选项；
- `src/lib/providers/provide-abp-platform.spec.ts`：覆盖模块名、`apiName` 常量、
  12 个服务类及 Token 的单例复用。

```powershell
pnpm build:packages
pnpm test
# 只运行本包
pnpm exec vitest run packages/platform
```

## 构建

```powershell
pnpm build:packages
```

`packages/tsconfig.json` 已将 `platform` 纳入 project references，构建输出到
`packages/platform/dist/public-api.js` 与对应类型声明，入口为
`src/public-api.ts`。
