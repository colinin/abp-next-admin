# @abp/theme

## 模块作用

`@abp/theme` 为 uni-app 提供 Wot 主题变量、主题色、共享主题偏好、系统主题监听、原生导航栏与 tabBar 同步，以及视口缩放组合式函数。

## 能力

- `lightThemeVars` / `darkThemeVars` 与 `themeVarsByMode`：维护 Wot `ConfigProviderThemeVars`，默认颜色采用 Wot UI 的浅色 / 深色主题调色板；
- `provideAbpTheme({ light, dark })`：支持传入自定义浅色 / 深色变量，传入后整体替换对应模式的内置变量；
- `ABP_THEME` 共享主题 store，持久化偏好到 `abp.theme`；
- 主题偏好支持 `light`、`dark`、`system`；
- 主题色提供默认配色和 6 个预设颜色，切换后生成整套主色与中性色变量，持久化到 `abp.theme.color`；
- `useTheme()`：应用级主题初始化、系统主题监听与原生导航栏 / tabBar 同步；
- `useThemePreference()`：业务组件读取或修改主题偏好；
- `useViewportScale(options)`：根据窗口尺寸计算整体缩放，适配手机横屏和平板；
- 原生同步使用 `uni.setNavigationBarColor()` 与 `uni.setTabBarStyle()`。

## 使用说明

在宿主组合根注册主题时，可传入自定义浅色和深色变量：

```ts
import { createAbpApp, provideAbpCore, readEnvironment } from '@abp/core'
import { darkThemeVars, lightThemeVars, provideAbpTheme } from '@abp/theme'

createAbpApp(
  provideAbpCore({ environment: readEnvironment() }),
  provideAbpTheme({
    light: {
      ...lightThemeVars,
      filledBottom: '#f5f7fa',
    },
    dark: {
      ...darkThemeVars,
      filledBottom: '#0b1220',
    },
  }),
)
```

传入的 `light` / `dark` 对象会整体替换对应默认变量，未传入的模式继续使用内置变量。当前模式的原生导航栏和 tabBar 颜色会根据生效变量中的 `filledBottom`、`filledOppo`、`textAuxiliary` 与 `primary6` 计算。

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

const { themeColor, themePreference, setThemeColor, setThemePreference } = useThemePreference()
setThemePreference('dark')
setThemeColor('#12B886')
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
