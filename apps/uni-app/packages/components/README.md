# @abp/components

## 模块作用

`@abp/components` 提供 ABP uni-app 宿主可复用的 Wot UI 组件、通用 CRUD 逻辑、弹层逻辑和公共文案。组件与逻辑按目录存放在 `src/lib/navbar`、`src/lib/section`、`src/lib/icon-cell`、`src/lib/crud` 和 `src/lib/popup`，各目录通过 `index.ts` 导出并由 `src/public-api.ts` 汇总；通用文案位于 `src/lib/locale`。

## 能力

- `AbpNavbar`：基于 `wd-navbar` 的页面导航栏，自动显示返回箭头并通过 `ABP_ROUTER.navigateBack()` 返回，其余属性和插槽透传给 `wd-navbar`；
- `AbpIconCell`：基于 `wd-cell` 的带图标单元格，prefix 插槽使用 `wd-icon`；
- `AbpSection`：带标题、装饰线和内容插槽的分组组件；
- `AbpCrudListLayout`：默认内置搜索、排序工具栏、滚动列表、空状态、错误状态和底部固定分页，并可通过 `form`、`formFields`、`formSchema` 等契约内置创建/编辑表单弹窗；`#search`、`#toolbar`、默认插槽和 `#footer` 仍保留用于局部覆盖；
- `AbpCrudSortBar`：左侧使用 `wd-drop-menu` 选择排序字段，右侧使用 `wd-sort-button` 切换升序、降序和重置；
- `AbpCrudPagination`：封装 `wd-pagination`，默认不展示总条数，使用组件包内置的上一页/下一页文案；
- `AbpCrudFormPopup`：创建/编辑通用表单弹窗，支持通过 `AbpCrudFormField[]` 渲染文本、密码、多行输入和开关字段，也保留默认插槽覆盖；负责标题、关闭、保存/取消按钮、表单校验和 `saving` 状态；
- `useAbpCrudComponent`：返回 `[AbpCrudComponent, crudApi]`，组件内置搜索、排序、列表、分页、表单弹窗、条目操作面板以及 toast/dialog；调用方只传 `options` 并渲染组件；
- `useAbpPopup`：返回 `[AbpPopup, popupApi]`，统一管理弹层打开、关闭、数据和内容属性；
- `useAbpCrudList`：搜索、服务端分页、排序、加载状态、越界页回退和空状态文案；默认不传 `sorting`，排序字段切换只在存在排序方向时重新加载，切换排序方向会回到第 1 页；
- `useAbpCrudActions`：确认弹窗、操作防重、成功/失败提示和操作后刷新；
- `useAbpCrudForm`：创建/编辑表单的打开、关闭、提交和提交后刷新；
- `provideAbpComponents({ i18n })`：把 `components.*` 中英文文案合并到宿主已注册的 `zh-*`、`en-*` 语言；
- 将 `title`、`label`、`value`、`is-link` 等 Wot cell 属性及事件透传给 `wd-cell`；
- 图标使用 Wot 的 `wd-cell__prefix` 类，间距遵循主题的 `cellIconSpacingRight`；
- `icon-color` 支持 Wot 主题变量或自定义颜色。

## 使用说明

页面导航栏：

```vue
<script setup lang="ts">
import { AbpNavbar } from '@abp/components'
</script>

<template>
  <AbpNavbar title="页面标题" safe-area-inset-top>
    <template #right>
      <!-- 右侧操作 -->
    </template>
  </AbpNavbar>
</template>
```

`AbpNavbar` 需要宿主注册 `ABP_ROUTER`；首页四个 tabBar 页面使用各自的 `wd-navbar`，不包含返回按钮。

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

宿主页面按组件名分目录使用，例如 `app/src/pages/settings/index.vue`。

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

在组合根注册通用 CRUD 文案（需在 `provideAbpI18n({ i18n })` 之后）：

```ts
import { provideAbpComponents } from '@abp/components'
import { createAbpApp, provideAbpCore, readEnvironment } from '@abp/core'
import { provideAbpI18n } from '@abp/i18n'

createAbpApp(
  provideAbpCore({ environment: readEnvironment() }),
  provideAbpI18n({ i18n }),
  provideAbpComponents({ i18n }),
)
```

### 组件式 CRUD（推荐）

`useAbpCrudComponent` 返回 `[AbpCrudComponent, crudApi]`。页面只渲染返回的组件，列表、表单、条目操作和提示都由组件内部完成：

```vue
<script setup lang="ts">
import { useAbpCrudComponent, type AbpCrudFormField } from '@abp/components'
import { useValidation } from '@abp/validation'

const validation = useValidation()

const [AbpCrudComponent, crudApi] = useAbpCrudComponent<EntityDto>({
  fetchPage: (query) => service.getList(query),
  pageSize: 5,
  sortFields: ['userName', 'name', 'creationTime'],
  defaultSortField: 'userName',
  sortOptions: () => [
    { label: '用户名', value: 'userName' },
    { label: '姓名', value: 'name' },
  ],
  searchPlaceholder: '搜索',
  itemComponent: EntityCard,
  itemTitle: (item) => item.userName,
  itemActions: (item) => [{ key: 'edit', name: '编辑' }],
  onItemAction: (action, item, context) => {
    if (action.key === 'edit') {
      context.openEdit(item)
    }
  },
  form: {
    createForm: createEmptyForm,
    create: (model) => service.create(model),
    update: (item, model) => service.update(item.id, model),
    title: (item) => (item ? '编辑记录' : '新增记录'),
    fields: (item): AbpCrudFormField[] => [
      { prop: 'userName', title: '用户名', clearable: true },
      { prop: 'password', title: '密码', type: 'password', visible: !item },
      { prop: 'isActive', title: '启用', type: 'switch' },
    ],
    schema: (item) =>
      validation.createFormSchema({
        userName: validation.fieldRequired({ name: '用户名' }),
        password: item
          ? []
          : validation.fieldRequired({ name: '密码' }),
      }),
  },
})

</script>

<template>
  <AbpCrudComponent />
</template>
```

- 组件首次挂载时自动加载列表；`immediate: false` 可关闭自动加载；
- 只传 DTO 泛型即可使用；需要约束 `crudApi.form` 的类型时，可再传第二个泛型 `<TDto, TForm>`；
- `crudApi` 提供 `refresh`、`search`、`changePage`、`setSortField`、`setSortDirection`、`openCreate`、`openEdit`、`submitForm`、`openActions`、`handleAction` 等方法和列表、表单状态；
- `fields`、`schema`、`title` 会收到当前编辑项，可用于按新建/编辑动态调整字段；
- `itemActions` 与 `onItemAction` 的上下文包含 `run`、`confirmAndRun`、`toast`、`dialog`、`refresh`、`openEdit` 等操作能力；
- 生成的组件会自动渲染条目操作面板、`wd-dialog` 和 `wd-toast`，不需要页面再声明。

### 弹层

`useAbpPopup` 返回 `[AbpPopup, popupApi]`。传入组件作为弹层内容，内部使用 `wd-popup` 控制显示：

```vue
<script setup lang="ts">
import { useAbpPopup } from '@abp/components'

const [EntityPopup, popupApi] = useAbpPopup<EntityDto>(EntityEditor, {
  popupProps: { position: 'bottom', round: true, safeAreaInsetBottom: true },
})

function openEditor(item: EntityDto): void {
  popupApi.open(item)
}
</script>

<template>
  <EntityPopup />
</template>
```

内容组件通过 `data` prop 接收 `open(data)` 传入的数据，也可以通过 `useAbpPopupApi()` 获取 `open`、`close`、`setData`、`setState`。如果传入的组件本身就是受控弹层（支持 `v-model:model-value`），会自动直接渲染，不再包裹 `wd-popup`；也可以显式设置 `asShell: true/false`。

### 底层组合式函数与布局

需要自行编排页面时，仍可使用 `useAbpCrudList`、`useAbpCrudActions`、`useAbpCrudForm`：

```ts
import { useAbpCrudActions, useAbpCrudForm, useAbpCrudList } from '@abp/components'
import { useDialog, useToast } from '@wot-ui/ui'
import { reactive } from 'vue'

const toast = useToast()
const dialog = useDialog()

const list = useAbpCrudList({
  fetchPage: (query) => service.getList(query),
  pageSize: 5,
  sortFields: ['userName', 'name', 'creationTime'],
  defaultSortField: 'userName',
  onLoadError: (message) => toast.error({ msg: message }),
})

const actions = useAbpCrudActions({
  toast,
  dialog,
  reload: () => list.refresh(false),
})

const form = reactive(createEmptyForm())
const crudForm = useAbpCrudForm({
  form,
  createForm: createEmptyForm,
  create: (model) => service.create(model),
  update: (item, model) => service.update(item.id, model),
  toast,
  canOpen: () => !actions.operating.value,
  afterSubmit: () => list.refresh(false),
})

const {
  searchInput,
  sortField,
  sortDirection,
  items,
  loading,
  loadFailed,
  emptyText,
  currentPage,
  totalCount,
  pageSize,
  search,
  setSortField,
  setSortDirection,
  retryLoad,
  changePage,
} = list
const { formVisible, saving, closeForm, submitForm } = crudForm
```

`AbpCrudListLayout` 默认会渲染搜索框、排序栏、加载/错误/空状态、列表项、底部分页以及表单弹窗。调用方通过 props 和事件传入状态与契约，不再需要自己编写这四个区域：

```vue
<script setup lang="ts">
import { computed } from 'vue'
import {
  AbpCrudListLayout,
  type AbpCrudFormField,
} from '@abp/components'
import { useValidation } from '@abp/validation'

const validation = useValidation()
const sortOptions = [
  { label: '用户名', value: 'userName' },
  { label: '姓名', value: 'name' },
  { label: '创建时间', value: 'creationTime' },
]
const formFields = computed<AbpCrudFormField[]>(() => [
  { prop: 'userName', title: '用户名', compact: true, alignRight: true, clearable: true },
  { prop: 'email', title: '邮箱', compact: true, alignRight: true, clearable: true },
  { prop: 'password', title: '密码', type: 'password' },
  { prop: 'isActive', title: '启用账号', type: 'switch' },
])
const formSchema = computed(() =>
  validation.createFormSchema({
    userName: validation.fieldRequired({ name: '用户名' }),
    email: [
      ...validation.fieldRequired({ name: '邮箱' }),
      ...validation.fieldDoNotValidEmailAddress({ name: '邮箱' }),
    ],
  }),
)
</script>

<template>
  <AbpCrudListLayout
    v-model:search="searchInput"
    v-model:form-visible="formVisible"
    search-placeholder="搜索"
    :sort-field="sortField"
    :sort-direction="sortDirection"
    :sort-options="sortOptions"
    :items="items"
    :loading="loading"
    :load-failed="loadFailed"
    :empty-text="emptyText"
    :item-component="EntityCard"
    :current-page="currentPage"
    :total="totalCount"
    :page-size="pageSize"
    :form="form"
    form-title="编辑记录"
    :form-fields="formFields"
    :form-schema="formSchema"
    :saving="saving"
    @search="search"
    @update:sort-field="setSortField"
    @update:sort-direction="setSortDirection"
    @retry="retryLoad"
    @item-select="openItem"
    @page-change="changePage"
    @submit="submitForm"
    @close="closeForm"
  />
</template>
```

默认列表项组件需要接收 `item` prop 并通过 `select` 事件返回列表项；未传 `item-component` 时使用内置的简单卡片和 `item-label`。默认表单字段支持 `text`、`password`、`textarea`、`switch` 四种类型，`visible` 可控制字段显隐；`form-fields` 模式仍可通过 `AbpCrudFormPopup` 的默认插槽覆盖。`#search`、`#toolbar`、默认插槽和 `#footer` 仍可用于局部替换默认实现。

`SortButton` 方向值 `1`、`-1`、`0` 分别表示升序、降序和重置；`AbpCrudSortBar` 通过 `update:field`、`update:direction` 事件交给列表逻辑处理。`AbpCrudListQuery` 的字段为 `filter`、`sorting`、`skipCount`、`maxResultCount`，其中 `sorting` 仅在排序方向非 `0` 时传入。

## 测试方法

```powershell
pnpm test
pnpm exec vitest run packages/components
pnpm check
```

## 构建方法

```powershell
pnpm build:packages
```

构建入口为 `src/public-api.ts`，输出为 `dist/public-api.js` 与类型声明。
