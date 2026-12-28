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

## 视口缩放

`useViewportScale(options)` 根据窗口尺寸计算整体缩放倍数，用于弹窗等需要适配横屏与平板的场景。
必须在组件 `setup` 中调用；挂载时注册 `uni.onWindowResize`，卸载时取消监听。

```ts
import { useViewportScale } from '@abp/theme'

const { scale } = useViewportScale({
  referenceHeight: 540,
  verticalGutter: 32,
  tabletMinSide: 600,
  maxScale: 1.5,
})
```

`options` 属性：

| 属性              | 类型   | 必填 | 默认值 | 说明                                                 |
| ----------------- | ------ | ---- | ------ | ---------------------------------------------------- |
| `referenceHeight` | number | 是   | -      | 设计基准高度（px）；窗口可用高度低于该值时按比例缩小 |
| `verticalGutter`  | number | 否   | 32     | 视口上下预留的空白总和（px）                         |
| `tabletMinSide`   | number | 否   | 600    | 窗口短边达到该值后视为平板并允许放大                 |
| `maxScale`        | number | 否   | 1.5    | 平板场景允许的最大放大倍数                           |

默认值同时从 `@abp/theme` 导出为常量，便于外部复用或作为显式 options 传入：
`DEFAULT_VIEWPORT_SCALE_VERTICAL_GUTTER = 32`、
`DEFAULT_VIEWPORT_SCALE_TABLET_MIN_SIDE = 600`、
`DEFAULT_VIEWPORT_SCALE_MAX_SCALE = 1.5`。

返回值 `{ scale }`：`scale` 为 `ComputedRef<number>`。计算时先根据短边判断是否按平板放大，
再以 `(窗口高度 - verticalGutter) / referenceHeight` 计算高度适配倍数，最终取两者的较小值；
因此横屏或可用高度不足时优先保证内容完整显示。

## 结构

- `src/lib/styles/light.ts`、`dark.ts`：Wot `ConfigProviderThemeVars`；
- `src/lib/styles/index.ts`：`themeVarsByMode`、`nativeThemeColorsByMode` 与 `ThemeMode` 相关类型出口；
- `src/lib/theme-store.ts`：`createThemeStore()` 工厂。主题 ref、初始化标记、系统主题监听、全局 watch 与 `effectScope` 都在闭包内，不把 `systemTheme` 等状态提升为模块级可变全局变量；
- `src/lib/tokens/theme.token.ts`：`ABP_THEME`；
- `src/lib/providers/provide-abp-theme.ts`：`provideAbpTheme()`，通过 `@abp/core` 的 `useFactory` 注册唯一的 `AbpThemeStore` 实例；
- `src/lib/composables/use-theme.ts`：
  - `useTheme()`：只在 `App.ku.vue` 调用；初始化状态、建立一次全局主题 watch 与系统监听，并通过 `onMounted` / `onShow` 同步原生导航栏和 tabBar；
  - `useThemePreference()`：只读取共享 refs 和 setter，不注册订阅，供设置页等业务组件使用。
- `src/lib/composables/use-viewport-scale.ts`：`useViewportScale(options)`，按窗口尺寸计算整体缩放倍数并监听 `uni.onWindowResize`；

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
