# @abp/i18n

宿主 UI 的 i18n 子包：保存应用自有文案（`Ux` 资源），并把页面与配置中的翻译统一适配到
`@abp/core` 的 `AbpLocalizationService.instant`。

## 使用

`src/kernel.ts` 在 `createAbpApp()` 中追加 `provideAbpI18n()`，注册 `ABP_I18N` 服务。
页面通过 `useI18n()` 使用：

```ts
import { useI18n } from '@abp/i18n'

const { t, t$ } = useI18n()
t('mine.profile') // 个人中心（当前语言为 zh-Hans 时）
t('theme.currentDisplay', '深色模式') // 当前显示：深色模式
```

- `AbpI18nService.t()` / `t$()` 分别调用核心 `AbpLocalizationService.instant` / `get`，文本统一使用
  `Ux::key` 资源命名；
- 服务构造时调用 `localization.addLocalization()` 注册 `zh-Hans`、`zh`、`zh-CN`、`en`、`en-US`
  五组文化别名，因此能随核心 localization 状态响应式更新；
- `currentLanguage` / `currentLanguage$` / `setLanguage()` 代理核心 localization 的语言状态；
  `setLanguage()` 同时调用 `uni.setLocale()`，让 uni-app 原生页面标题、tabBar 与核心本地化使用同一语言。

## 资源

- `src/lib/resources/zh-Hans.ts`：简体中文源文案，同时导出 `I18nKey` 类型；
- `src/lib/resources/en.ts`：英文文案，与中文资源键保持一一对应；
- `src/lib/resources/index.ts`：`abpI18nLocalizations` 与 `ABP_I18N_RESOURCE_NAME = 'Ux'`；
- 宿主 `src/locale/{zh-Hans,zh,zh-CN,en,en-US}.json`：与 `Ux` 资源同键的 uni-app 原生语言包，
  供 uni-app 解析 `pages.json` / `definePage` 中的 `%key%` 占位符。

## uni-app 原生对接

- `src/tabbar/config.ts` 直接写 `text: '%tabbar.home%'`、`'%tabbar.todo%'`、`'%tabbar.message%'`、`'%tabbar.mine%'`，
  由 uni-app 使用语言包渲染，不再调用 `getAbpI18nText()` 或 `uni.setTabBarItem()`；
- `%login.title%`、`%settings.title%`、`%profile.title%` 直接用于三个页面的
  `definePage({ style: { navigationBarTitleText: ... } })`，由 uni-app 的导航栏 i18n getter 解析；
- 页面内容中的动态文案仍由 `useI18n().t()` / `t$()` 经 `AbpLocalizationService.instant` / `get` 获取；
  调用 `setLanguage()` 时核心语言与 `uni.setLocale()` 同步更新，原生占位符与 `t()` 文本一起切换。

## 构建

```powershell
pnpm build:packages
pnpm test
```
