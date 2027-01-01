# @abp/identity

## 模块作用

`@abp/identity` 是 ABP Identity 与 LINGYUN Identity 的 uni-app 模块包，提供用户、角色、声明类型、会话、组织单元、用户查找和用户集成接口，以及用户管理页面。

## 能力

- 覆盖 `Volo.Abp.Identity.HttpApi` 与 `LINGYUN.Abp.Identity.HttpApi` 的 7 组控制器，共 73 个 HTTP action，统一使用 `apiName: 'AbpIdentity'`；
- 用户：CRUD、角色分配、按 ID/用户名/邮箱查找、组织单元、声明、重置密码、双因素验证、锁定与解锁；
- 角色：CRUD、全部角色、组织单元和声明；
- 组织单元：CRUD、树查询、移动、角色与用户成员及未加入列表；
- 声明类型、用户会话、用户查找与用户集成接口；
- 通过包根入口导出 `UsersPage` 用户管理组件，供主应用子包页面直接引用；
- 用户管理组件（H5/App）：通过 `useAbpCrudComponent` 获取 `[AbpCrudComponent, crudApi]`，复用内置搜索、排序、列表、分页、表单弹窗和条目操作，提供搜索、分页、新增、编辑、角色管理（支持搜索角色）、启停、锁定/解锁、重置密码和删除；
- 内置 `zh-Hans` 与 `en` 用户管理文案；传入宿主 i18n 时，将 `identity.users.*` 文案合并到宿主已有的 `zh-*` / `en-*` 语言；
- 导出完整 DTO、权限常量、7 个服务 Token 和 `provideAbpIdentity({ i18n })`。

| 服务 / Token                                                            | 控制器                                    | Action 数 |
| ----------------------------------------------------------------------- | ----------------------------------------- | --------- |
| `AbpIdentityUserService` / `ABP_IDENTITY_USER`                          | `IdentityUserController`（ABP + LINGYUN） | 22        |
| `AbpIdentityRoleService` / `ABP_IDENTITY_ROLE`                          | `IdentityRoleController`（ABP + LINGYUN） | 13        |
| `AbpIdentityClaimTypeService` / `ABP_IDENTITY_CLAIM_TYPE`               | `IdentityClaimTypeController`             | 6         |
| `AbpIdentitySessionService` / `ABP_IDENTITY_SESSION`                    | `IdentitySessionController`               | 2         |
| `AbpIdentityOrganizationUnitService` / `ABP_IDENTITY_ORGANIZATION_UNIT` | `OrganizationUnitController`              | 17        |
| `AbpIdentityUserLookupService` / `ABP_IDENTITY_USER_LOOKUP`             | `IdentityUserLookupController`            | 4         |
| `AbpIdentityUserIntegrationService` / `ABP_IDENTITY_USER_INTEGRATION`   | `IdentityUserIntegrationController`       | 9         |

## 使用说明

```ts
import { createAbpApp, provideAbpCore, readEnvironment } from '@abp/core'
import { provideAbpComponents } from '@abp/components'
import { provideAbpI18n } from '@abp/i18n'
import {
  ABP_IDENTITY_ORGANIZATION_UNIT,
  ABP_IDENTITY_USER,
  IdentityUserPermissions,
  provideAbpIdentity,
} from '@abp/identity'
import { createI18n } from 'vue-i18n'

const i18n = createI18n({
  legacy: false,
  globalInjection: true,
  locale: 'zh-Hans',
  fallbackLocale: 'zh-Hans',
  messages: {
    en: {},
    'zh-Hans': {},
  },
})
const app = createAbpApp(
  provideAbpCore({ environment: readEnvironment() }),
  provideAbpI18n({ i18n }),
  provideAbpComponents({ i18n }),
  provideAbpIdentity({ i18n }),
)

const users = await app.resolve(ABP_IDENTITY_USER).getList({
  filter: 'admin',
  maxResultCount: 20,
})
const organizationUnits = await app.resolve(ABP_IDENTITY_ORGANIZATION_UNIT).getRootList()

console.log(users.items, organizationUnits.items, IdentityUserPermissions.Create)
```

用户专属文案位于 `src/lib/locale`，通用 CRUD 文案位于 `@abp/components`。宿主在启动时把同一个 i18n 实例传给 `provideAbpComponents({ i18n })` 与 `provideAbpIdentity({ i18n })`，provider 会根据 `availableLocales` 自动合并文案；不传 i18n 时仅注册 HTTP 代理与组件。

用户管理组件源码位于 `src/lib/pages/users`，由包根入口导出为 `UsersPage`，主应用页面 `app/src/sub-pages/identity/users/index.vue` 只负责注册路由并渲染组件；当前路由为 `/sub-pages/identity/users/index`，微信小程序暂不支持该组件页面。

## 测试方法

```powershell
pnpm test
pnpm exec vitest run packages/identity
pnpm check
```

## 构建方法

```powershell
pnpm build:packages
```

构建入口为 `src/public-api.ts`，输出为 `dist/public-api.js` 与类型声明。
