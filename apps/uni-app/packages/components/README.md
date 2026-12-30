# @abp/components

## 模块作用

`@abp/components` 提供 ABP uni-app 宿主可复用的 Wot UI 组件。

## 能力

- `AbpIconCell`：基于 `wd-cell` 的带图标单元格，prefix 插槽使用 `wd-icon`；
- `AbpSection`：带标题、装饰线和内容插槽的分组组件；
- 将 `title`、`label`、`value`、`is-link` 等 Wot cell 属性及事件透传给 `wd-cell`；
- 图标使用 Wot 的 `wd-cell__prefix` 类，间距遵循主题的 `cellIconSpacingRight`；
- `icon-color` 支持 Wot 主题变量或自定义颜色。

## 使用说明

```vue
<script setup lang="ts">
import { AbpIconCell } from '@abp/components'
</script>

<template>
  <AbpIconCell
    title="我的待办"
    icon="check-circle-fill"
    icon-color="#2563EB"
    is-link
    @click="openTodo"
  />
</template>
```

宿主页面按组件名分目录使用，例如 `src/pages/settings/index.vue`。

分组标题：

```vue
<script setup lang="ts">
import { AbpSection } from '@abp/components'
</script>

<template>
  <AbpSection title="快捷入口">
    <!-- 分组内容 -->
  </AbpSection>
</template>
```

## 测试方法

```powershell
pnpm test
pnpm check
```

## 构建方法

```powershell
pnpm build:packages
```

构建入口为 `src/public-api.ts`，输出为 `dist/public-api.js` 与类型声明。
