# @abp/notifications

`@abp/notifications` 是 ABP `Notifications` 模块的 uni-app HTTP 代理包，对应后端
`aspnet-core/modules/realtime-notifications/LINGYUN.Abp.Notifications.HttpApi`。所有请求统一使用
`apiName: 'Notifications'`，通过 `@abp/core` 的 `ABP_HTTP` 复用现有结果解包、
`RemoteServiceError` 处理与 OAuth 401 刷新重试链。

本包提供 HTTP 访问、IoC 注册，以及当前用户通知列表、订阅管理与通知序列化组合式函数；不包含页面、
通知 UI、轮询或 SignalR 实时连接。

## 能力

当前覆盖 6 个控制器、27 个 HTTP action：

| 服务 / Token                                                                  | 控制器                                  | 方法                                                                                                 | 数量 |
| ----------------------------------------------------------------------------- | --------------------------------------- | ---------------------------------------------------------------------------------------------------- | ---- |
| `AbpNotificationService` / `ABP_NOTIFICATION`                                 | `NotificationController`                | `getAssignableNotifiers`、`getAssignableProviders`、`getAssignableTemplates`、`send`、`sendTemplate` | 5    |
| `AbpMyNotificationService` / `ABP_MY_NOTIFICATION`                            | `MyNotificationController`              | `delete`、`get`、`getList`、`markReadState`                                                          | 4    |
| `AbpMySubscriptionService` / `ABP_MY_SUBSCRIPTION`                            | `MySubscriptionController`              | `getAllList`、`getList`、`isSubscribed`、`subscribe`、`unSubscribe`                                  | 5    |
| `AbpNotificationSendRecordService` / `ABP_NOTIFICATION_SEND_RECORD`           | `NotificationSendRecordController`      | `delete`、`getList`、`reSend`                                                                        | 3    |
| `AbpNotificationGroupDefinitionService` / `ABP_NOTIFICATION_GROUP_DEFINITION` | `NotificationGroupDefinitionController` | `create`、`delete`、`get`、`getList`、`update`                                                       | 5    |
| `AbpNotificationDefinitionService` / `ABP_NOTIFICATION_DEFINITION`            | `NotificationDefinitionController`      | `create`、`delete`、`get`、`getList`、`update`                                                       | 5    |

## 使用

```ts
import { createAbpApp, provideAbpCore, readEnvironment } from '@abp/core'
import {
  ABP_MY_NOTIFICATION,
  ABP_NOTIFICATION,
  AbpNotificationReadState,
  provideAbpNotifications,
} from '@abp/notifications'

const app = createAbpApp(
  provideAbpCore({ environment: readEnvironment() }),
  provideAbpNotifications(),
)

await app.resolve(ABP_NOTIFICATION).send({
  name: 'Task.Assigned',
  data: { taskId: 'task-1' },
  toUsers: [{ userId: 'user-id' }],
})

const unread = await app.resolve(ABP_MY_NOTIFICATION).getList({
  readState: AbpNotificationReadState.UnRead,
  maxResultCount: 20,
})
```

宿主 `src/kernel.ts` 已经调用 `provideAbpNotifications()`。页面可以从 `@abp/core` 的
`container` 解析具体服务类或对应 Token。

## 组合式函数

### `useMyNotifications()`

当前用户通知列表的状态与请求统一放在该组合式函数中，页面只消费响应式状态并绑定事件：

```ts
import { AbpNotificationReadState, useMyNotifications } from '@abp/notifications'

const {
  notifications,
  loading,
  error,
  currentPage,
  pageSize,
  total,
  readState,
  sorting,
  refresh,
  changePage,
  setReadState,
  setSorting,
  markAsRead,
} = useMyNotifications()

await refresh()
await setReadState(AbpNotificationReadState.Read)
await setSorting('creationTime desc')
await changePage(2)
if (notifications.value[0]) {
  await markAsRead(notifications.value[0])
}
```

- 首次状态：`readState = AbpNotificationReadState.UnRead`、`sorting = 'none'`、
  `currentPage = 1`、`pageSize = 10`；`sorting = 'none'` 时请求不携带 `sorting` 字段；
- `readState` 可选 `'all'`、`AbpNotificationReadState.UnRead`、`AbpNotificationReadState.Read`；
  `'all'` 时请求不携带 `readState` 字段；
- `sorting` 可选 `'none'`、`'creationTime desc'`、`'creationTime asc'`；切换筛选或排序会回到第一页；
- `setReadState` / `setSorting` 接受 `wd-drop-menu-item` 的 `change` 事件值（`string | number`），
  非法值会被忽略；`changePage` 会按当前总条数限制页码；
- 请求通过 `AbpMyNotificationService.getList` 发送，输入为 `skipCount`、`maxResultCount` 以及按需携带的
  `readState` / `sorting`；`notifications` 已由 `useNotificationSerializer()` 解析标题、内容与说明；
- 并发请求返回的旧响应会被忽略；请求失败时 `error` 保存异常，异常仍会向调用方抛出，由页面展示提示；
- `markAsRead(notification)` 仅在通知未读时调用 `markReadState`，原样传递通知 DTO 中的字符串 ID
  （雪花长整型，避免 JavaScript 精度丢失），标记为 `Read` 后刷新当前列表；已读通知和同一通知的并发标记请求会被忽略；
- 组合式函数不注册 `onShow` 等页面生命周期，宿主页面在 `onShow` 时调用 `refresh()`。

### `useMySubscriptions()`

当前用户通知订阅管理：

```ts
import { useMySubscriptions } from '@abp/notifications'

const { providers, visibleGroups, activeProvider, refresh, toggle, isSubscribed, isPending } =
  useMySubscriptions()

await refresh()
await toggle(notification, activeProvider.value, true)
```

- `refresh()` 并发调用 `getAllList()`、`getAssignableNotifiers()` 与 `getAssignableProviders()`，
  加载订阅记录、可订阅通知定义和提供者；`visibleGroups` 按当前 `activeProvider` 过滤通知，
  通知的 `providers` 为空表示所有提供者都可以发布；
- 订阅记录中 `provider` 为空时用 `*` 表示订阅全部提供者；`isSubscribed(name, provider)` 对
  全提供者订阅和指定提供者订阅都返回 true；
- `toggle(notification, providerName, checked)` 对齐 vben5 的规则：没有可用提供者时订阅或退订
  整个通知（不传 `provider`）；勾选时若该通知所有可用提供者都已选中，则改为订阅全部提供者，
  否则只订阅当前提供者；取消时按当前提供者退订；写入成功后重新调用 `getAllList()` 刷新订阅快照；
- `isPending(name, provider)` 标识单条订阅请求的加载状态，并忽略同一通知、同一提供者的并发重复请求；
- 组合式函数不注册页面生命周期，宿主订阅页在 `onShow` 时调用 `refresh()`。

### `useNotificationSerializer()`

`deserialize(notification)` 对齐 vben5 的通知序列化规则：

- 从 `data.extraProperties` 读取 `title`、`message`、`description`；
- `extraProperties.L` 为 `true` 或 `'true'` 时，按 `resourceName` / `ResourceName`、
  `name` / `Name`、`values` / `Values` 调用 ABP 本地化服务，并替换 `{name}` / `{0}` 占位符；
- 返回的 `data` 为 `extraProperties`，同时保留通知 ID、类型、严重程度、已读状态等原始 DTO 字段；
- 可显式传入本地化服务以隔离测试，默认从 `ABP_LOCALIZATION` 解析。

### `useNotificationContent()`

`resolveContent(notification)` 根据 `contentType` 返回 `{ kind, richText, html, text }`：

- `Html`：保留原始 HTML，由 Wot `wd-rich-text` 的白名单解析与展示；
- `Markdown`：通过 `markdown-it`（启用 HTML、换行与自动链接）渲染为 HTML，再交给 `wd-rich-text`；
- `Text` / `Json`：不渲染 HTML，页面使用 `wd-text` 显示纯文本；
- 正文内容不在此处请求，直接使用 `getList` 返回的通知 DTO 与序列化结果。

宿主 `src/pages/home/message/index.vue` 使用上述组合式函数实现消息列表：两个 `wd-drop-menu-item`
分别控制已读筛选与排序，`wd-pagination` 显示分页，默认展示未读消息且不排序。消息页固定为
视口高度，导航栏与筛选栏固定，列表在内部 `scroll-view` 滚动；分页、筛选或排序后回到列表顶部。
点击通知时通过 `useDialog()` + `wd-dialog` 显示标题、时间、说明与正文，对未读通知调用
`markAsRead()`；HTML / Markdown 正文使用 `wd-rich-text`，并支持关闭对话框。

宿主 `src/pages/settings/notifications/index.vue` 使用 `useMySubscriptions()` 实现消息订阅管理：
顶部 `wd-cell` + `wd-picker` 选择通知渠道，`wd-collapse` 按通知分组折叠，`wd-cell` + `wd-switch` 展示并切换每个通知的
订阅状态；设置页已增加通知入口。

## 路由与参数约定

- 所有控制器均带 `[Authorize]`；本包不处理登录态，直接复用宿主的 OAuth 与会话链路。
  发送通知、发送记录和定义管理等 action 的权限由后端校验。
- 所有动态路径段都通过 `encodeURIComponent` 编码，包括通知名称、分组名称和数字 ID。
- `MyNotificationController` 的后端路由拼写是
  `/api/notifications/my-notifilers`（`notifilers` 为后端原有拼写），本包保持该路径。
- `markReadState` 使用 `PUT /api/notifications/my-notifilers/mark-read-state`，请求体为
  `NotificationMarkReadStateInput`；删除与详情使用 `/{id}`，ID 为 `long`，在 TypeScript 中使用
  `number`。
- 订阅接口：
  - `getAllList()` → `GET /api/notifications/my-subscribes/all`；
  - `getList(input)` → `GET /api/notifications/my-subscribes`，分页与 `provider` 通过查询参数传递；
  - `isSubscribed(input)` → `GET /api/notifications/my-subscribes/is-subscribed/{Name}`，
    `name` 放在路径中，`provider` 放在查询参数中；
  - `subscribe(input)` → `POST /api/notifications/my-subscribes`，请求体为
    `SubscriptionsGetByNameDto`；
  - `unSubscribe(input)` → `DELETE /api/notifications/my-subscribes`，`name` 与 `provider`
    通过查询参数传递，不发送请求体。
- `send` 与 `sendTemplate` 分别请求 `POST /api/notifications/send` 与
  `/api/notifications/send/template`；`getAssignableProviders()` 返回来自 `@abp/core` 的
  `AbpNameValue` 列表。
- 发送记录：`DELETE /api/notifications/send-records/{id}` 删除，
  `POST /api/notifications/send-records/{id}/re-send` 重发且不发送请求体，
  `GET /api/notifications/send-records` 按筛选条件分页查询。
- 分组定义与通知定义分别使用
  `/api/notifications/definitions/groups` 与
  `/api/notifications/definitions/notifications` 前缀；名称放在路径中，创建/更新使用请求体，
  列表条件通过查询参数传递。
- 所有分页输入以 `params: { ...input }` 形式传给 `ABP_HTTP`，查询字段使用 camelCase，
  ASP.NET Core 模型绑定不区分大小写。

## DTO 与枚举

`src/lib/models` 按领域拆分。通用 DTO 基础类型统一由 `@abp/core` 的
`models/abp.models.ts` 提供，包括 `ExtensibleObject`、`EntityDto`、`ListResultDto`、
`PagedResultDto`、`PagedAndSortedResultRequestDto` 与 `Dictionary`；

- 本包不再维护 `common.models.ts`；
- `notification.models.ts`：通知、模板、发送、发送记录、当前用户通知及枚举；
- `subscription.models.ts`：订阅查询与订阅结果；
- `notification-definition.models.ts`：通知分组定义与通知定义的创建、更新、查询 DTO。

主要枚举值：

- `AbpNotificationLifetime`：`Persistent = 0`、`OnlyOne = 1`；
- `AbpNotificationType`：`Application = 0`、`System = 10`、`User = 20`、`ServiceCallback = 30`；
- `AbpNotificationSeverity`：`Success = 0`、`Info = 10`、`Warn = 20`、`Error = 30`、`Fatal = 40`；
- `AbpNotificationContentType`：`Text = 0`、`Html = 1`、`Markdown = 2`、`Json = 3`；
- `AbpNotificationReadState`：`Read = 0`、`UnRead = 1`；
- `AbpNotificationSendState`：`None = 0`、`Disabled = 1`、`Sent = 2`、`Failed = 3`。

`AbpNotificationData` 的 `extraProperties` 携带通知数据，后端约定的标题、内容等字段位于
`extraProperties` 中。

## 测试

```powershell
pnpm build:packages
pnpm test
# 只运行本包
pnpm exec vitest run packages/notifications
```

## 构建

```powershell
pnpm build:packages
```

`packages/tsconfig.json` 已将 `notifications` 纳入 project references，构建输出到
`packages/notifications/dist/public-api.js` 与对应类型声明，入口为
`src/public-api.ts`。
