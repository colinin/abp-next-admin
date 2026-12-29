# @abp/notifications

## 模块作用

`@abp/notifications` 是 ABP Notifications 模块的 uni-app HTTP 代理包，提供通知、当前用户通知、订阅、发送记录和通知定义相关服务及组合式函数。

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
