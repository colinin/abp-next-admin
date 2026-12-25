# @abp/i18n

主应用 i18n 适配子包：`vue-i18n` 的 `createI18n` 初始化与 `Ux` 本地化资源由主应用
`src/locale` 持有；本包负责把主应用的 i18n 实例注入容器，并监听
`AbpConfigStateService` 的 `localization` 变化，把 ABP 后端本地化资源动态合并到 `vue-i18n`。

## 使用

主应用 `src/locale/index.ts` 使用官方 `createI18n` 创建实例（`legacy: false`、`globalInjection: true`），
`messages` 直接来自 `src/locale/zh-Hans.json` / `en.json` 的 `Ux` 资源；`src/main.ts` 调用 `app.use(i18n)`。
`src/kernel.ts` 在 `createAbpApp()` 中调用 `provideAbpI18n(i18n)`，把该实例注册为
`ABP_I18N_INSTANCE`。

页面通过 `useI18n()` 使用 `@abp/i18n` 的适配器：

```ts
import { useI18n } from '@abp/i18n'

const { t, t$ } = useI18n()
t('mine.profile') // 个人中心（当前语言为 zh-Hans 时）
t('theme.currentDisplay', '深色模式') // 当前显示：深色模式
```

- `AbpI18nService` 注入 `ABP_CONFIG_STATE`、`ABP_SESSION_STATE` 与 `ABP_I18N_INSTANCE`；
- 构造时 `watch(() => configState.getOne('localization'), ..., { immediate: true, deep: true, flush: 'sync' })`，
  当 localization 出现或变化时同步 `i18n.global.locale`，并把 `localization.resources`（以及
  `localization.values`）经 `resolveLocalizationResource()` 合并 baseResources 后，以
  `ResourceName::Key` 为平铺 key 调用 `i18n.global.mergeLocaleMessage(culture, messages)`；
  例如 `AbpIdentity::UserName` 可直接通过 `i18n.global.t()` 使用；
- `t()` / `t$()` 使用注入实例的 `i18n.global.t`；`currentLanguage` / `currentLanguage$` 读取
  `vue-i18n` 的 `locale`；`setLanguage()` 更新 `i18n.global.locale`、核心会话语言与 `uni.setLocale()`。

## 主应用资源与页面标题

- `apps/uni-app/src/locale/{zh-Hans,en}.json` 是 `Ux` 文案的唯一源，`src/locale/index.ts` 使用
  `createI18n` 直接消费；uni-app 也直接用该目录的语言包解析 `%tabbar.*%` 占位符；没有同步脚本；
- `src/tabbar/config.ts` 保持 `%tabbar.home%` 等当前占位符配置，由 uni-app 直接读取 `src/locale/*.json` 语言包解析；
- 所有页面使用 `wd-navbar` 替代默认导航栏，`pages.config.ts` 的 `globalStyle.navigationStyle` 为
  `custom`；各页面 `title` 直接使用 `t('tabbar.home')` / `t('profile.title')` 等 vue-i18n key，
  非 tab 子页通过 `useNavbarBack()` 提供返回按钮；
- `@abp/i18n` 包不再包含初始化、资源或 `@abp/i18n/i18n` 子路径导出。
