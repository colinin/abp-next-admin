# @abp/setting-management

## 模块作用

`@abp/setting-management` 提供 ABP SettingManagement 时区设置的 HTTP 代理与 IoC 注册。

## 能力

- `provideAbpSettingManagement()`：注册 `@abp/setting-management` 模块、服务与 Token；
- `AbpTimezoneSettingService` / `ABP_TIMEZONE_SETTING`：读取系统时区、当前用户时区和可选时区列表；
- 更新当前用户时区与系统时区；
- `ABP_SETTING_MANAGEMENT_REMOTE_SERVICE_NAME` 固定为 `AbpSettingManagement`；
- 提供 `AbpTimeZone` 类型（`AbpNameValue`，`value` 为 IANA 时区标识）。

| 方法                      | HTTP 请求                                                        | 返回值                   |
| ------------------------- | ---------------------------------------------------------------- | ------------------------ |
| `getTimeZone()`           | `GET /api/setting-management/timezone`                           | `Promise<string>`        |
| `getMyTimeZone()`         | `GET /api/setting-management/timezone/my-timezone`               | `Promise<string>`        |
| `getTimeZones()`          | `GET /api/setting-management/timezone/timezones`                 | `Promise<AbpTimeZone[]>` |
| `setMyTimeZone(timezone)` | `POST /api/setting-management/timezone/my-timezone?timezone=...` | `Promise<void>`          |
| `update(timezone)`        | `POST /api/setting-management/timezone?timezone=...`             | `Promise<void>`          |

## 使用说明

```ts
import { createAbpApp, provideAbpCore, readEnvironment } from '@abp/core'
import { ABP_TIMEZONE_SETTING, provideAbpSettingManagement } from '@abp/setting-management'

const app = createAbpApp(
  provideAbpCore({ environment: readEnvironment() }),
  provideAbpSettingManagement(),
)

const timezone = app.resolve(ABP_TIMEZONE_SETTING)
const current = await timezone.getMyTimeZone()
const options = await timezone.getTimeZones()
await timezone.setMyTimeZone('Asia/Shanghai')
```

## 测试方法

```powershell
pnpm test
pnpm exec vitest run packages/setting-management
pnpm check
```

## 构建方法

```powershell
pnpm build:packages
```

构建入口为 `src/public-api.ts`，输出为 `dist/public-api.js` 与类型声明。
