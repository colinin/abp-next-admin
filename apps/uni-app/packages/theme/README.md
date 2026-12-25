# @abp/theme

uni-app 主题包：集中维护浅色 / 深色 `ConfigProviderThemeVars`、共享主题偏好、
系统主题监听与原生导航栏 / tabBar 颜色同步。

## 使用

在应用根包装组件 `App.ku.vue` 中只调用一次应用级 hook：

```vue
<script setup lang="ts">
import { useTheme } from '@abp/theme'

const { theme, themeVars } = useTheme()
</script>

<template>
  <wd-config-provider :theme="theme" :theme-vars="themeVars">
    <KuRootView />
  </wd-config-provider>
</template>
```

业务组件读取或修改主题偏好时使用无副作用的 `useThemePreference()`：

```ts
import { useThemePreference, type ThemePreference } from '@abp/theme'

const { theme, themePreference, setThemePreference } = useThemePreference()
setThemePreference('dark' satisfies ThemePreference)
```

`setThemePreference()` 支持 `light` / `dark` / `system`，并把偏好写入 `abp.theme`。
`system` 会读取系统主题并随 `uni.onThemeChange` 实时变化。

## 结构

- `src/lib/styles/light.ts`、`dark.ts`：Wot `ConfigProviderThemeVars`；
- `src/lib/styles/index.ts`：`themeVarsByMode`、`nativeThemeColorsByMode` 与 `ThemeMode` 相关类型出口；
- `src/lib/theme-store.ts`：`createThemeStore()` 工厂。主题 ref、初始化标记、系统主题监听、全局 watch 与 `effectScope` 都在闭包内，不把 `systemTheme` 等状态提升为模块级可变全局变量；
- `src/lib/tokens/theme.token.ts`：`ABP_THEME`；
- `src/lib/providers/provide-abp-theme.ts`：`provideAbpTheme()`，通过 `@abp/core` 的 `useFactory` 注册唯一的 `AbpThemeStore` 实例；
- `src/lib/composables/use-theme.ts`：
  - `useTheme()`：只在 `App.ku.vue` 调用；初始化状态、建立一次全局主题 watch 与系统监听，并通过 `onMounted` / `onShow` 同步原生导航栏和 tabBar；
  - `useThemePreference()`：只读取共享 refs 和 setter，不注册订阅，供设置页等业务组件使用。

`App.ku.vue` 为每个页面提供根包装；`useTheme()` 中的主题 watch 使用独立 `effectScope` 只建立一次，
系统主题监听在 store 内也只注册一次。页面不再调用 `useNativeTheme()` 或单独订阅主题。

## 原生同步

`syncNativeTheme()` 从 `nativeThemeColorsByMode` 取当前主题颜色：

- `uni.setNavigationBarColor()` 同步导航栏背景与前景色；
- `uni.setTabBarStyle()` 同步 tabBar 未选中色、选中色与背景色。

## 依赖与构建

`@abp/theme` 依赖 `@abp/core`（容器工厂注册）、`@dcloudio/uni-app`（根包装组件生命周期）、
`@wot-ui/ui`（仅类型）与 `vue`。宿主 `src/kernel.ts` 在 `createAbpApp()` 中追加 `provideAbpTheme()`。

```powershell
pnpm build:packages
pnpm test
```
