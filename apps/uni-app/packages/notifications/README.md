# @abp/notifications

## 模块作用

`@abp/notifications` 是 ABP Notifications 模块的 uni-app 客户端包，提供通知、当前用户通知、订阅、发送记录、通知定义相关服务，以及即时通知接收能力。

## 能力

- 通知代理：共 6 个控制器、27 个 HTTP action，统一使用 `apiName: 'Notifications'`。

| 服务 / Token                                                                  | 控制器                                  | Action 数 |
| ----------------------------------------------------------------------------- | --------------------------------------- | --------- |
| `AbpNotificationService` / `ABP_NOTIFICATION`                                 | `NotificationController`                | 5         |
| `AbpMyNotificationService` / `ABP_MY_NOTIFICATION`                            | `MyNotificationController`              | 4         |
| `AbpMySubscriptionService` / `ABP_MY_SUBSCRIPTION`                            | `MySubscriptionController`              | 5         |
| `AbpNotificationSendRecordService` / `ABP_NOTIFICATION_SEND_RECORD`           | `NotificationSendRecordController`      | 3         |
| `AbpNotificationGroupDefinitionService` / `ABP_NOTIFICATION_GROUP_DEFINITION` | `NotificationGroupDefinitionController` | 5         |
| `AbpNotificationDefinitionService` / `ABP_NOTIFICATION_DEFINITION`            | `NotificationDefinitionController`      | 5         |

- `useMyNotifications()`：通知列表、默认未读筛选、排序、分页、刷新、标记已读；
- `useMySubscriptions()`：订阅记录、通知定义与提供者加载，按渠道订阅 / 退订；
- `useNotificationSerializer()`：解析 `data.extraProperties` 中的标题、内容、说明和 ABP 本地化字段；
- `useNotificationContent()`：区分 Text、JSON、HTML、Markdown，Markdown 通过 `markdown-it` 转为 HTML；
- 通知正文可由 Wot `wd-rich-text` 展示；已读状态通过 `markReadState` 更新；
- 完整的通知 DTO、订阅 DTO、发送记录 DTO 与相关枚举。
- 即时通知：`useNotificationRealtime()` 接收通知，读取连接状态与最近一条通知；
- `AbpNotificationRealtimeService` / `ABP_NOTIFICATION_REALTIME`：基于 `@abp/realtime` 的通知实时连接服务。

## 使用说明

注册通知模块并调用服务：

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

页面中使用组合式函数：

```ts
import {
  AbpNotificationReadState,
  useMyNotifications,
  useNotificationContent,
  useNotificationSerializer,
  useMySubscriptions,
} from '@abp/notifications'

const { notifications, refresh, setReadState, markAsRead } = useMyNotifications()
const { resolveContent } = useNotificationContent()
const { deserialize } = useNotificationSerializer()
const { providers, visibleGroups, refresh: refreshSubscriptions, toggle } = useMySubscriptions()

await refresh()
await setReadState(AbpNotificationReadState.Read)
```

接收即时通知：

```ts
import { container } from '@abp/core'
import { ABP_OAUTH } from '@abp/oauth'
import { useNotificationRealtime } from '@abp/notifications'

const oauth = container.resolve(ABP_OAUTH)
const { start, stop, onNotification } = useNotificationRealtime()

const off = onNotification((notification) => {
  console.log(notification.title, notification.message)
})

// 默认从 apis.Notifications 读取服务根地址，并连接 /signalr-hubs/notifications。
await start({
  accessTokenFactory: () => oauth.getAccessToken(),
})

off()
stop()
```

- 所有调用 `useNotificationRealtime()` 的页面共享同一条连接。
- 默认监听 `get-notification`；WebSocket 使用 `access_token` 查询参数认证，后端需在 `SignalR:MapPath` 中包含 `notifications`。
- 全局 `wd-dialog` 提示、查看跳转和消息页刷新由宿主订阅 `onNotification` 处理。

## 测试方法

```powershell
pnpm test
pnpm exec vitest run packages/notifications
pnpm check
```

## 构建方法

```powershell
pnpm build:packages
```

构建入口为 `src/public-api.ts`，输出为 `dist/public-api.js` 与类型声明。
