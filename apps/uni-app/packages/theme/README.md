# @abp/theme

## 模块作用

`@abp/theme` 为 uni-app 提供 Wot 主题变量、共享主题偏好、系统主题监听、原生导航栏与 tabBar 同步，以及视口缩放组合式函数。

## 能力

- `lightThemeVars` / `darkThemeVars` 与 `themeVarsByMode`：维护 Wot `ConfigProviderThemeVars`；
- `ABP_THEME` 共享主题 store，持久化偏好到 `abp.theme`；
- 主题偏好支持 `light`、`dark`、`system`；
- `useTheme()`：应用级主题初始化、系统主题监听与原生导航栏 / tabBar 同步；
- `useThemePreference()`：业务组件读取或修改主题偏好；
- `useViewportScale(options)`：根据窗口尺寸计算整体缩放，适配手机横屏和平板；
- 原生同步使用 `uni.setNavigationBarColor()` 与 `uni.setTabBarStyle()`。

## 使用说明

在应用根组件中调用一次 `useTheme()`：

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

设置页读取和修改主题：

```ts
import { useThemePreference } from '@abp/theme'

const { themePreference, setThemePreference } = useThemePreference()
setThemePreference('dark')
```

视口缩放：

```ts
import { useViewportScale } from '@abp/theme'

const { scale } = useViewportScale({
  referenceHeight: 540,
  verticalGutter: 32,
  tabletMinSide: 600,
  maxScale: 1.5,
})
```

## 测试方法

```powershell
pnpm test
pnpm exec vitest run packages/theme
pnpm check
```

## 构建方法

```powershell
pnpm build:packages
```

构建入口为 `src/public-api.ts`，输出为 `dist/public-api.js` 与类型声明。
