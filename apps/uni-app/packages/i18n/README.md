# @abp/i18n

## 模块作用

`@abp/i18n` 是主应用 `vue-i18n` 与 ABP 本地化配置之间的适配包：注入主应用 i18n 实例，并把后端配置中的 ABP 本地化资源动态合并到 `vue-i18n`。

## 能力

- `provideAbpI18n({ i18n })`：通过 options 注册主应用的 i18n 实例；
- `AbpI18nService`：监听 `AbpConfigStateService.localization`，同步当前语言并合并 ABP 资源；
- `useI18n()`：返回 `t()`、`t$()`、`currentLanguage`、`currentLanguage$` 与 `setLanguage()`；
- 支持以 `ResourceName::Key` 访问后端本地化文本，动态合并 `resources` 与旧版 `values`；
- `setLanguage()` 同时更新 `vue-i18n`、core 会话语言与 `uni.setLocale()`；
- 主应用的 `Ux` 文案由宿主 `app/src/locale/zh-Hans.json` 与 `app/src/locale/en.json` 维护。

## 使用说明

宿主在创建 i18n 实例后注册：

```ts
import { createI18n } from 'vue-i18n'
import { createAbpApp, provideAbpCore, readEnvironment } from '@abp/core'
import { provideAbpI18n } from '@abp/i18n'

const i18n = createI18n({
  legacy: false,
  globalInjection: true,
  messages: {/* 宿主 Ux 资源 */},
})

createAbpApp(provideAbpCore({ environment: readEnvironment() }), provideAbpI18n({ i18n }))
```

页面中使用：

```ts
import { useI18n } from '@abp/i18n'

const { t, t$ } = useI18n()

t('mine.profile')
t('theme.currentDisplay', '深色模式')
const title = t$('profile.title')
```

## 测试方法

```powershell
pnpm test
pnpm exec vitest run packages/i18n
pnpm check
```

## 构建方法

```powershell
pnpm build:packages
```

构建入口为 `src/public-api.ts`，输出为 `dist/public-api.js` 与类型声明。
