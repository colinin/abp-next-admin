# @abp/setting-management

`@abp/setting-management` 是 ABP SettingManagement 的 uni-app 设置管理模块，当前提供时区设置的 HTTP 代理与 IoC 注册，对应后端 `aspnet-core/modules/settings` 的 `TimeZoneSettingsController`。

本包只负责 HTTP 访问，不包含设置页、表单或 UI 状态；页面组合、提示与本地状态由宿主 `src/pages/settings/useSettingsTimezone.ts` 和 `@abp/core` 的 `ABP_TIMEZONE` 负责。

## 能力

- `provideAbpSettingManagement()`：注册 `@abp/setting-management` 模块、`AbpTimezoneSettingService` 与对应的 Token；
- `AbpTimezoneSettingService` / `ABP_TIMEZONE_SETTING`：系统时区、当前用户时区、可选时区列表，以及当前用户 / 系统时区更新；
- `ABP_SETTING_MANAGEMENT_REMOTE_SERVICE_NAME`：固定为 `AbpSettingManagement`，用于 `ABP_HTTP` 的 `apiName`；
- `AbpTimeZone`：`AbpNameValue` 的别名，结构为 `{ name: string; value: string }`，`value` 是 IANA 时区标识。

## 使用

```ts
import { createAbpApp, provideAbpCore, readEnvironment } from '@abp/core'
import { ABP_TIMEZONE_SETTING, provideAbpSettingManagement } from '@abp/setting-management'

const app = createAbpApp(
  provideAbpCore({ environment: readEnvironment() }),
  provideAbpSettingManagement(),
)

const timeZoneSetting = app.resolve(ABP_TIMEZONE_SETTING)
const [myTimeZone, timeZones] = await Promise.all([
  timeZoneSetting.getMyTimeZone(),
  timeZoneSetting.getTimeZones(),
])
```

宿主 `src/kernel.ts` 已调用 `provideAbpSettingManagement()`；在需要时也可以直接从 `@abp/core` 的 `container` 解析 `ABP_TIMEZONE_SETTING` 或 `AbpTimezoneSettingService` 类。

## HTTP 代理

所有方法通过 `@abp/core` 的 `ABP_HTTP` 发起请求，统一使用 `apiName: ABP_SETTING_MANAGEMENT_REMOTE_SERVICE_NAME`，因此会复用宿主的 ABP 结果解包、RemoteServiceError 处理和 OAuth 401 刷新重试链。

| 方法                      | HTTP 请求                                                              | 返回值                   | 说明                 |
| ------------------------- | ---------------------------------------------------------------------- | ------------------------ | -------------------- |
| `getTimeZone()`           | `GET /api/setting-management/timezone`                                 | `Promise<string>`        | 读取系统时区设置     |
| `getMyTimeZone()`         | `GET /api/setting-management/timezone/my-timezone`                     | `Promise<string>`        | 读取当前用户时区设置 |
| `getTimeZones()`          | `GET /api/setting-management/timezone/timezones`                       | `Promise<AbpTimeZone[]>` | 获取可选时区列表     |
| `setMyTimeZone(timezone)` | `POST /api/setting-management/timezone/my-timezone?timezone=<encoded>` | `Promise<void>`          | 更新当前用户时区     |
| `update(timezone)`        | `POST /api/setting-management/timezone?timezone=<encoded>`             | `Promise<void>`          | 更新系统时区设置     |

- 两个更新方法使用查询参数传递时区，并通过 `encodeURIComponent` 编码；请求体为 `undefined`，HTTP 选项作为 `post` 的第三个参数传入；
- 本包不吞掉 HTTP 错误，错误对象原样交给调用方；
- 后端权限：`getTimeZone()` 与 `update()` 需要 `SettingManagement.TimeZone` 权限；`getMyTimeZone()`、`setMyTimeZone()` 与 `getTimeZones()` 需要已认证用户。

## Token 与 Provider

```ts
import {
  ABP_SETTING_MANAGEMENT_REMOTE_SERVICE_NAME,
  ABP_TIMEZONE_SETTING,
  AbpTimezoneSettingService,
  provideAbpSettingManagement,
} from '@abp/setting-management'
```

| 导出                                         | 类型 / 实例                 | 说明                                          |
| -------------------------------------------- | --------------------------- | --------------------------------------------- |
| `provideAbpSettingManagement()`              | `AbpModule`                 | 模块名 `@abp/setting-management`              |
| `AbpTimezoneSettingService`                  | 类 / 单例                   | 时区设置 HTTP 代理                            |
| `ABP_TIMEZONE_SETTING`                       | `AbpTimezoneSettingService` | 指向 `AbpTimezoneSettingService` 单例的 Token |
| `ABP_SETTING_MANAGEMENT_REMOTE_SERVICE_NAME` | `'AbpSettingManagement'`    | HTTP `apiName` 常量                           |
| `AbpTimeZone`                                | `AbpNameValue`              | 时区显示名与 IANA 值                          |

`provideAbpSettingManagement()` 通过 `useClass` 注册 `AbpTimezoneSettingService`，再通过 `useExisting` 将 `ABP_TIMEZONE_SETTING` 指向同一单例，因此两种解析方式得到同一个实例。

## 宿主设置页

宿主 `src/pages/settings/index.vue` 的主题、语言、时区三个 Cell 共用同一个 `wd-cell-group`。时区 Cell 使用 `time-line` 图标和 `--wot-primary-4`，由 `src/pages/settings/useSettingsTimezone.ts` 管理：

1. 从 `@abp/core` 解析 `ABP_TIMEZONE` 与从本包解析 `ABP_TIMEZONE_SETTING`；
2. `canEditTimeZone` 直接使用 `ABP_TIMEZONE.isUtcClockEnabled$`，只有 UTC 时钟模式才允许打开时区 picker；
3. 首次打开时调用 `getTimeZones()`，把 `AbpTimeZone` 映射为 `{ label: name, value }`；
4. 选择时区后调用 `setMyTimeZone(timeZone)`，成功后调用 `AbpTimezoneService.setTimezone(timeZone)` 同步当前会话时区；
5. 列表加载或切换失败时使用 `settings.timeZoneLoadFailed` 文案提示。

当前时区标签由 `timeZoneOptions` 按当前 `timezone$` 匹配显示；时区选项列表在当前页面实例内缓存，打开 picker 时只在为空的情况下请求一次。

## 测试

```powershell
pnpm build:packages
pnpm test
# 只运行本包
pnpm exec vitest run packages/setting-management
```

本包测试按服务拆分：

- `src/lib/services/timezone-setting.service.spec.ts`：覆盖 `AbpTimezoneSettingService` 的五个 HTTP 方法、路径、返回类型、`apiName`、时区编码与无请求体的 POST 调用；
- `src/lib/providers/provide-abp-setting-management.spec.ts`：覆盖 `provideAbpSettingManagement()` 的模块名、`AbpTimezoneSettingService` 注册和 `ABP_TIMEZONE_SETTING` 单例复用。

## 构建

```powershell
pnpm build:packages
```

`packages/tsconfig.json` 已将 `setting-management` 纳入 project references，构建输出到 `packages/setting-management/dist/public-api.js` 与对应类型声明，入口为 `src/public-api.ts`。
