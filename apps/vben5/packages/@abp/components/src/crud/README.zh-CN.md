# CRUD

[English](./README.md) | 简体中文

`@abp/components/crud` 提供基于 ABP 的通用 CRUD 能力：

- `useAbpDataTable` / `AbpDataTable`：ABP 分页、排序、查询、行操作、选择项和删除确认；
- `useAbpEditorModal` / `AbpEditorModal`：基于 Vben Modal + Vben Form 的新增/编辑/查看弹窗；
- `useAbpEditorDrawer` / `AbpEditorDrawer`：相同编辑生命周期，使用 Vben Drawer 容器；
- `crud/form`：Modal/Drawer 共用的表单逻辑，包括 Tabs 表单；
- 类型工具：`AbpIdOf`、`AbpRowKey`、`AbpDataTableOptions`、`AbpEditorModalOptions` 等。

## 模块与导入

```ts
import { useAbpDataTable } from '@abp/components/crud/table';
import { useAbpEditorModal } from '@abp/components/crud/modal';
import { useAbpEditorDrawer } from '@abp/components/crud/drawer';
```

| 入口                          | 导出                            |
| ----------------------------- | ------------------------------- |
| `@abp/components/crud/table`  | `useAbpDataTable` 及表格类型    |
| `@abp/components/crud/modal`  | `useAbpEditorModal` 及弹窗类型  |
| `@abp/components/crud/drawer` | `useAbpEditorDrawer` 及抽屉类型 |
| `@abp/components/crud/form`   | 编辑器共享表单类型和辅助函数    |
| `@abp/components/crud`        | 统一再导出以上模块及共享类型    |

建议从最小子路径导入，避免把无关编辑器容器一起引入。

## 快速开始

```ts
import type { AbpDataTableApi } from '@abp/components/crud/table';
import type { BookDto, CreateUpdateBookDto } from './types';

import { useAbpDataTable } from '@abp/components/crud/table';
import { useAbpEditorModal } from '@abp/components/crud/modal';
import { useBooksApi } from './useBooksApi';

const {
  createApi,
  deleteApi,
  deleteManyApi,
  getApi,
  getPagedListApi,
  updateApi,
} = useBooksApi();

let tableApi!: AbpDataTableApi<BookDto>;

const [Modal, modalApi] = useAbpEditorModal<BookDto, CreateUpdateBookDto>({
  create: createApi,
  update: updateApi,
  get: getApi,
  idKey: (dto) => dto.id,
  titleKey: (dto) => dto.name,
  refresh: () => tableApi.refresh(),
  formOptions: {
    schema: [
      { component: 'Input', fieldName: 'name', label: '名称' },
      { component: 'InputNumber', fieldName: 'price', label: '单价' },
    ],
  },
});
const [Table, tableApiInstance] = useAbpDataTable<BookDto>({
  edit: (row) => {
    void modalApi.open(row);
  },
  formOptions: {
    schema: [
      {
        component: 'Input',
        fieldName: 'filter',
        label: '搜索',
      },
    ],
  },
  gridOptions: {
    columns: [
      { field: 'name', title: '名称', sortable: true },
      { field: 'price', title: '单价', sortable: true },
    ],
  },
  load: ({ pager, searchValues, sortable }) =>
    getPagedListApi({
      maxResultCount: pager.maxResultCount,
      skipCount: pager.skipCount,
      sorting: sortable?.sorting,
      ...searchValues,
    }),
  rowKey: 'id',
  delete: (dto) => deleteApi(dto.id),
  deleteMany: deleteManyApi,
});

tableApi = tableApiInstance;
```

```vue
<template>
  <Table :table-title="$t('Books')">
    <template #toolbar-tools>
      <Button type="primary" @click="modalApi.create()">新建</Button>
    </template>
  </Table>

  <Modal />
</template>
```

`rowKey` 是表格运行时的主键字段，用于删除和 checkbox 的行身份；编辑器中的 `idKey` 是 DTO 到主键值的访问器，用于 `update` 和 `get`。

## `useAbpDataTable`

### 数据加载契约

```ts
interface AbpDataTableSortable {
  field: string;
  order: string;
  /** 已拼接好的排序表达式，例如 "name asc" */
  sorting: string;
}

interface AbpDataTableLoadParams {
  pager: {
    maxResultCount: number;
    skipCount: number;
  };
  searchValues: Record<string, any>;
  sortable?: AbpDataTableSortable;
}
```

`load` 为必填项，典型实现：

```ts
load: ({ pager, searchValues, sortable }) =>
  getPagedListApi({
    maxResultCount: pager.maxResultCount,
    skipCount: pager.skipCount,
    sorting: sortable?.sorting,
    ...searchValues,
  }),
```

`sortable.sorting` 已由表格拼接完成；未排序时 `sortable` 为 `undefined`。

### 响应格式与前端分页

默认响应格式：

```ts
{
  items: BookDto[];
  totalCount: number;
}
```

ABP 的 `PagedResultDto` 默认即可直接使用。字段路径不同或存在嵌套时，通过 `response` 配置：

```ts
useAbpDataTable<BookDto>({
  load,
  response: {
    list: 'result.items',
    total: 'result.totalCount',
  },
});
```

当 `totalCount` 缺失、为 `null`、空字符串或非法值时，表格自动回退到**客户端分页**：

- `totalCount` 使用返回项数量；
- 当前页从返回数组中本地截取；
- `pagerConfig.enabled` 为 `false` 时使用全部返回项。

### 配置项

| 配置 | 说明 |
| --- | --- |
| `load` | 必填。使用 `pager`、`searchValues`、`sortable` 加载数据 |
| `delete` | 删除单条，接收 DTO；启用默认删除操作和 `tableApi.delete` |
| `deleteMany` | 按 id 批量删除；启用 `tableApi.deleteMany` |
| `rowKey` | 运行时行主键字段，默认 `id`；用于删除和 checkbox 行身份 |
| `deleteWarnMessage` | 自定义单条删除确认文案 |
| `response` | 自定义列表和总数字段路径 |
| `edit` | 默认编辑操作回调，通常为 `modalApi.open(row)` |
| `editAuth` / `deleteAuth` | 传给 `VbenTableAction` 的权限码 |
| `editText` / `deleteText` | 自定义操作文案 |
| `editIcon` / `deleteIcon` | 自定义操作图标 |
| `actions` | 每行追加的 `VbenTableAction` 操作项 |
| `dropdownActions` | 追加到“更多”下拉中的操作项 |
| `actionColumn` | `{ title?, width? }`，传 `false` 不生成默认操作列 |
| `formOptions` | 查询表单的 Vben Form 配置 |
| `gridOptions` | vxe-grid 配置；`columns` 会与自动操作列合并 |
| `gridEvents` | 带类型的 vxe-grid 事件，额外支持 `onCheckboxChange(rows)` |
| `showSearchForm` | 是否显示查询表单 |
| `separator` | 查询表单与表格之间的分隔条配置 |
| `segmented` | `'card'`、`'zone'` 或 `false` |
| `tableTitle` / `tableTitleHelp` | 表格标题与标题帮助 |
| `formClass` | 查询表单外层 class |
| `class` | 组件外层 class |
| `gridClass` | vxe-grid class |

### 选择项、Checkbox 与排序

表格不会自动创建 checkbox 列，需要在 `gridOptions.columns` 中显式添加：

```ts
gridOptions: {
  columns: [
    { type: 'checkbox', align: 'center' },
    { field: 'name', title: '名称' },
  ],
}
```

通过 `gridEvents.onCheckboxChange` 监听选择项：

```ts
gridEvents: {
  onCheckboxChange(rows) {
    // rows: BookDto[]
  },
}
```

`onCheckboxChange` 是 CRUD 额外提供的事件，除普通 vxe-grid 事件外，会在以下场景触发：

- `checkboxChange`
- `checkboxAll`
- 数据变化导致选择被清空时

选择项行为：

- 表格数据变化时清空选择项（`dataChange`）；
- `tableApi.delete` / `tableApi.deleteMany` 刷新数据后同样会清空；
- `rowKey` 必须对应 DTO 的稳定主键字段，否则跨页选择身份会不正确。

排序行为：

- 表格关闭 vxe-grid 自动代理排序查询（`proxyConfig.sort: false`）；
- 服务端分页时，`sortChange` 只调用一次 `gridApi.query()`；
- 客户端分页时保持本地排序，不重新请求。

### 操作列

当 `actionColumn` 不为 `false` 时自动追加操作列：

- 字段：`action`
- 固定右侧
- 默认 `width` / `minWidth`：`150`
- 使用 `VbenTableAction` 渲染

默认操作：

- 提供 `edit` 时显示**编辑**；
- 提供 `delete` 时显示**删除**。

通过 `actions(row)` 追加自定义操作。若想完全自定义操作列，可设置 `actionColumn: false` 并自行通过 `#action` 插槽渲染。

### Table API

```ts
const [Table, tableApi] = useAbpDataTable<BookDto>({ ... });
```

`tableApi` 在 Vben vxe-grid API 基础上增加：

| 方法              | 说明                       |
| ----------------- | -------------------------- |
| `refresh()`       | 重新加载当前查询           |
| `delete(dto)`     | 确认并删除单条             |
| `deleteMany(ids)` | 确认并批量删除             |
| `edit(dto)`       | 调用配置的 `edit` 回调     |
| `query()`         | 执行底层 vxe-grid 代理查询 |

Vben vxe-grid 的其余 API 仍然可用。

### 插槽

`AbpDataTable` 保留 vxe-grid 的插槽，包括：

- `#table-title`
- `#toolbar-actions`
- `#toolbar-tools`
- `#action`
- 所有 vxe-grid 列插槽

```vue
<Table>
  <template #action="{ row }">
    <Button @click="modalApi.open(row)">编辑</Button>
  </template>
</Table>
```

定义 `#action` 会覆盖自动生成的操作按钮，但操作列本身仍会生成；如需完全关闭，请设置 `actionColumn: false`。

## 编辑器 Modal 与 Drawer

`useAbpEditorModal` 与 `useAbpEditorDrawer` 共用同一套生命周期、表单行为和配置，仅容器 API 及少量容器专属插槽不同。

```ts
const [Modal, modalApi] = useAbpEditorModal<BookDto, BookForm>({
  create: createApi,
  update: updateApi,
  get: getApi,
  idKey: (dto) => dto.id,
  refresh: () => tableApi.refresh(),
  formOptions: {
    schema: [],
  },
});
```

### 模式与 API

```ts
modalApi.open(); // 新增
modalApi.open(dto); // 编辑
modalApi.open(id); // 按 id 编辑，需要 get()
modalApi.open(dto, 'view'); // 查看
modalApi.create(); // 新增
modalApi.update(dtoOrId); // 编辑
modalApi.view(dtoOrId); // 查看
await modalApi.refresh(); // 重新拉取当前 DTO 并重新应用表单
```

规则：

- `open()` 无参数进入新增模式；
- `open(dto)` / `open(id)` 进入编辑模式；
- 第二个参数传 `'view'` 进入只读模式；
- 按 id 打开需要 `get(id)`，否则会提示错误通知；
- 查看模式会禁用表单并隐藏确认按钮；
- `refresh()` 在存在 `get` 时重新获取当前 DTO，然后重新应用模式和表单值。

### 配置项

| 配置            | 说明                                                      |
| --------------- | --------------------------------------------------------- |
| `formOptions`   | 必填。Vben Form / 编辑器表单配置                          |
| `idKey`         | 必填。从 DTO 取主键，传给 `update` 和 `get`               |
| `create`        | 新增 API，接收编码后的表单值                              |
| `update`        | 修改 API，接收 `idKey(dto)` 和编码后的表单值              |
| `get`           | 按 id 获取 DTO；按 id 打开、`update(id)`、`view(id)` 必需 |
| `refresh`       | 保存成功后的刷新回调，通常为 `tableApi.refresh()`         |
| `titleKey`      | 编辑/查看标题中的业务名称                                 |
| `modalOptions`  | 额外 Vben Modal 配置                                      |
| `drawerOptions` | 额外 Vben Drawer 配置（仅 Drawer）                        |
| `onOpen`        | 容器打开且表单已挂载后、应用表单值前调用                  |
| `onOpenChange`  | 容器打开状态变化回调                                      |
| `defaultValues` | 新增模式的默认值，支持对象或工厂函数                      |
| `title`         | 完全自定义标题，接收模式和当前 DTO                        |
| `description`   | 自定义描述，接收模式和当前 DTO                            |
| `onSuccess`     | 保存/刷新成功、关闭前调用                                 |

`onOpen` 参数：

```ts
{
  dto?: TDto;
  formApi: ExtendedFormApi<TFormValues>;
  mode: 'create' | 'edit' | 'view';
}
```

适合在表单 reset 前动态调整 schema。

### Modal API

Modal API 包含 Vben Modal API，并增加：

| 方法                 | 说明                            |
| -------------------- | ------------------------------- |
| `open(data?, mode?)` | 按 DTO/id 打开，或新增          |
| `create()`           | 新增模式打开                    |
| `update(dtoOrId)`    | 编辑模式打开                    |
| `view(dtoOrId)`      | 查看模式打开                    |
| `refresh()`          | 重新获取当前 DTO 并重新应用表单 |

### Drawer API

`useAbpEditorDrawer` 返回相同方法，只需把 `modalOptions` 换成 `drawerOptions`：

```ts
const [Drawer, drawerApi] = useAbpEditorDrawer<BookDto, BookForm>({
  create: createApi,
  update: updateApi,
  get: getApi,
  idKey: (dto) => dto.id,
  drawerOptions: { placement: 'right' },
  formOptions: { schema: [] },
});
```

`drawerApi` 的 `open`、`create`、`update`、`view`、`refresh` 行为与 `modalApi` 一致。

### 表单插槽

以 `form-` 开头的插槽会转发给内部 Form：

```vue
<Modal>
  <template #form-name="{ modelValue, componentField }">
    <Input v-bind="componentField" />
  </template>

  <template #form-property-changes="{ values }">
    {{ values.propertyChanges?.length }}
  </template>

  <template #form-submit-before="{ formApi, values }">
    <!-- 提交按钮前渲染 -->
  </template>

  <template #footer>
    <!-- 普通 Modal footer 插槽 -->
  </template>
</Modal>
```

规则：

- `#form-{field}` 映射 Form 的 `{field}` 插槽；
- 支持 kebab-case：`#form-property-changes` 映射 `propertyChanges`；
- `#form-default`、`#form-submit-before`、`#form-reset-before`、`#form-expand-before`、`#form-expand-after` 映射 Form 操作插槽；
- 其他 `#form-*` 映射同名 Form 插槽；
- 不带 `form-` 前缀的插槽传给 Modal/Drawer 容器（`#footer`、`#title` 等）。

Form 插槽参数由 `VbenFormSlots<TFormValues>` 推导。Drawer 额外支持 `#close-icon`。

### Tab 表单

在 `formOptions` 中提供 `tabs`，并给 schema 项设置 `tabKey`：

```ts
const [Modal] = useAbpEditorModal<BookDto, BookForm>({
  idKey: (dto) => dto.id,
  formOptions: {
    tabs: [
      { key: 'basic', title: '基本信息' },
      { key: 'advanced', title: '高级设置', disabled: false },
    ],
    schema: [
      { component: 'Input', fieldName: 'name', label: '名称', tabKey: 'basic' },
      {
        component: 'Input',
        fieldName: 'description',
        label: '描述',
        tabKey: 'advanced',
      },
    ],
  },
});
```

规则：

- Tabs 使用 `@vben-core/shadcn-ui` 的 `Tabs`、`TabsList`、`TabsTrigger` 渲染；
- `key` 必须唯一，并与 `schema.tabKey` 对应；
- 未设置 `tabKey` 的字段归入第一个 Tab；
- group schema 的子项默认继承 group 的 `tabKey`，可被单独覆盖；
- 所有 Tab 共用一个 Vben Form，字段始终挂载，切换 Tab 只隐藏其他 Tab 的字段，校验和提交统一执行；
- 编辑器打开时激活 Tab 重置为第一个；
- `formApi.setState()` / `formApi.updateSchema()` 会自动保持 Tab 装饰。

### 未保存变更

当前表单值与打开时记录的初始值不一致时，关闭会弹出确认：

- 仅新增/编辑模式检查；
- 查看模式不提示；
- 保存成功会更新基线并直接关闭；
- 切换 Tab 不提示；
- 初始基线在 `onOpen` 与 `formApi.reset` 之后记录。

默认文案：

- `crud.leaveConfirmTitle`
- `crud.unsavedChanges`

### 表单值与 codec

`onSubmit(values)` 接收 Vben Form 的提交值，因此 `create` / `update` 收到的是 codec 编码后的数据。不要在 `onSubmit` 中再次调用 `formApi.getValues()`。

未保存变更比较的初始值和当前值都通过 `formApi.getValues()` 获取，保证两侧使用同一 codec 结果。

## 类型

以下类型从对应模块及 `@abp/components/crud` 导出：

| 类型 | 用途 |
| --- | --- |
| `AbpRecord` | 基础记录类型 |
| `AbpId` | `number \| string` |
| `AbpIdOf<TDto>` | 从 `TDto.id` 推导主键值类型，无 `id` 时回退 `AbpId` |
| `AbpRowKey<TDto>` | `TDto` 的字符串字段名，用于 `rowKey` |
| `AbpDataTableSortable` | `field`、`order`、拼接后的 `sorting` |
| `AbpDataTableLoadParams` | `pager`、`searchValues`、可选 `sortable` |
| `AbpDataTableResponseOptions` | 自定义 `list` / `total` 路径 |
| `AbpDataTableGridEvents<TDto>` | vxe-grid 事件与 `onCheckboxChange` |
| `AbpDataTableActionColumnOptions` | 自动操作列标题/宽度 |
| `AbpDataTableOptions<TDto, TFormValues>` | 完整表格配置 |
| `AbpDataTableApi<TDto>` | 表格 API，包含 `delete`、`deleteMany`、`refresh`、`edit` |
| `AbpDataTableComponentProps<TDto, TFormValues>` | 表格组件 props |
| `AbpDataTableSlots<TDto>` | 表格插槽 |
| `AbpDataTableComponent<TDto, TFormValues>` | 表格组件类型 |
| `AbpEditorTab` | Tab 的 `key`、`title`、可选 `disabled` |
| `AbpEditorFormSchema<TFormValues>` | 带可选 `tabKey` 的 Form schema |
| `AbpEditorFormOptions<TFormValues>` | Vben Form 配置加 `tabs` |
| `AbpEditorMode` | `'create' \| 'edit' \| 'view'` |
| `AbpEditorOpenContext<TDto, TFormValues>` | `{ dto, formApi, mode }` |
| `AbpEditorModalOptions` / `AbpEditorModalApi` / `AbpEditorModalComponent` | Modal 类型 |
| `AbpEditorDrawerOptions` / `AbpEditorDrawerApi` / `AbpEditorDrawerComponent` | Drawer 类型 |

容器专属别名也已导出：

- `AbpEditorModalFormOptions`、`AbpEditorModalFormSlots`、`AbpEditorModalSlots`
- `AbpEditorDrawerFormOptions`、`AbpEditorDrawerFormSchema`、`AbpEditorDrawerTab`
- `AbpEditorDrawerMode`、`AbpEditorDrawerOpenContext`、`AbpEditorDrawerFormSlots`、`AbpEditorDrawerSlots`

`AbpIdOf` 从 `TDto.id` 推导主键值类型；没有 `id` 时回退 `number | string`。表格的 `rowKey` 是运行时配置，主键字段不是 `id` 时必须显式传入：

```ts
useAbpDataTable<BookDto>({
  rowKey: 'uuid',
  delete: (dto) => deleteApi(dto.uuid),
  // ...
});
```

## 本地化

CRUD 默认文案使用 `@abp/components` 的 `crud` 命名空间：

| Key                          | 用途           |
| ---------------------------- | -------------- |
| `crud.actions`               | 操作列标题     |
| `crud.create`                | 新增标题       |
| `crud.edit`                  | 编辑标题/操作  |
| `crud.view`                  | 查看标题       |
| `crud.delete`                | 删除操作       |
| `crud.saveSuccess`           | 保存成功提示   |
| `crud.deleteSuccess`         | 删除成功提示   |
| `crud.confirmTitle`          | 确认标题       |
| `crud.deleteWarnMessage`     | 单条删除提示   |
| `crud.deleteManyWarnMessage` | 批量删除提示   |
| `crud.leaveConfirmTitle`     | 未保存变更标题 |
| `crud.unsavedChanges`        | 未保存变更内容 |

应用需要通过 `loadComponentMessages` 加载 `@abp/components/locales`。
