# @abp/components

Reusable Wot UI components for the ABP uni-app host.

## AbpIconCell

`AbpIconCell` renders a `wd-cell` whose prefix slot contains a colored `wd-icon`.
Other Wot cell props (such as `title`, `label`, `value`, `is-link`) and event listeners
are forwarded to `wd-cell`.

```vue
<script setup lang="ts">
import { AbpIconCell } from '@abp/components'
</script>

<template>
  <AbpIconCell
    title="我的待办"
    icon="check-circle-fill"
    icon-color="var(--wot-primary-6)"
    is-link
    @click="openTodo"
  />
</template>
```

The component uses Wot's `wd-cell__prefix` class, so prefix spacing follows the
`cellIconSpacingRight` theme token. The icon color can be any Wot semantic color,
for example `var(--wot-success-main)`, `var(--wot-warning-main)` or
`var(--wot-danger-main)`.
