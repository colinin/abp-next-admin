# CRUD

English | [简体中文](./README.zh-CN.md)

`@abp/components/crud` provides reusable CRUD primitives for ABP applications:

- `useAbpDataTable` / `AbpDataTable` — ABP paging, sorting, search, row actions, selection and delete confirmation.
- `useAbpEditorModal` / `AbpEditorModal` — create/edit/view modal built on Vben Modal and Vben Form.
- `useAbpEditorDrawer` / `AbpEditorDrawer` — the same editor lifecycle inside a Vben Drawer.
- Shared editor form logic in `crud/form`, including tabbed forms.
- Typed helpers such as `AbpIdOf`, `AbpRowKey`, `AbpDataTableOptions` and `AbpEditorModalOptions`.

## Modules and imports

```ts
import { useAbpDataTable } from '@abp/components/crud/table';
import { useAbpEditorModal } from '@abp/components/crud/modal';
import { useAbpEditorDrawer } from '@abp/components/crud/drawer';
```

| Entry | Exports |
| --- | --- |
| `@abp/components/crud/table` | `useAbpDataTable` and table types |
| `@abp/components/crud/modal` | `useAbpEditorModal` and modal types |
| `@abp/components/crud/drawer` | `useAbpEditorDrawer` and drawer types |
| `@abp/components/crud/form` | Shared editor form types and helpers |
| `@abp/components/crud` | Barrel for all of the above plus shared ABP types |

The package also exposes the modules through these package export subpaths. Import from the narrowest subpath to avoid pulling in unrelated editor containers.

## Quick start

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
      { component: 'Input', fieldName: 'name', label: 'Name' },
      { component: 'InputNumber', fieldName: 'price', label: 'Price' },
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
        label: 'Search',
      },
    ],
  },
  gridOptions: {
    columns: [
      { field: 'name', title: 'Name', sortable: true },
      { field: 'price', title: 'Price', sortable: true },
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
      <Button type="primary" @click="modalApi.create()">New</Button>
    </template>
  </Table>

  <Modal />
</template>
```

`rowKey` is the table's runtime primary-key field and is used by delete and checkbox row identity. `idKey` in the editor is the DTO-to-id accessor used by `update` and `get`.

## `useAbpDataTable`

### Load contract

```ts
interface AbpDataTableSortable {
  field: string;
  order: string;
  /** Joined sorting expression, for example "name asc" */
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

`load` is required. A typical implementation:

```ts
load: ({ pager, searchValues, sortable }) =>
  getPagedListApi({
    maxResultCount: pager.maxResultCount,
    skipCount: pager.skipCount,
    sorting: sortable?.sorting,
    ...searchValues,
  }),
```

`sortable.sorting` is already joined by the table. When no column is sorted, `sortable` is `undefined` and `sorting` is omitted.

### Response and frontend pagination

The default response convention is:

```ts
{
  items: BookDto[];
  totalCount: number;
}
```

An ABP `PagedResultDto` with `items` and `totalCount` works without extra configuration. Use `response` when the API returns nested or differently named fields:

```ts
useAbpDataTable<BookDto>({
  load,
  response: {
    list: 'result.items',
    total: 'result.totalCount',
  },
});
```

The table falls back to **client-side pagination** when `totalCount` is missing, `null`, empty or invalid:

- `totalCount` becomes the returned item count;
- the current page is sliced locally;
- when `pagerConfig.enabled` is `false`, all returned items are used.

### Options

| Option | Description |
| --- | --- |
| `load` | Required. Loads rows using `pager`, `searchValues` and `sortable`. |
| `delete` | Deletes one row. Receives the DTO. Enables the default delete action and `tableApi.delete`. |
| `deleteMany` | Deletes multiple rows by id. Enables `tableApi.deleteMany`. |
| `rowKey` | Runtime row-key field. Defaults to `id`; used by delete and checkbox row identity. |
| `deleteWarnMessage` | Custom single-delete confirmation content. |
| `response` | Custom list and total paths. |
| `edit` | Called by the default edit action. Usually `modalApi.open(row)`. |
| `editAuth` / `deleteAuth` | Permission codes passed to `VbenTableAction`. |
| `editText` / `deleteText` | Override action text. |
| `editIcon` / `deleteIcon` | Override action icons. |
| `actions` | Additional `VbenTableAction` items for each row. |
| `dropdownActions` | Additional items rendered in the “more” dropdown. |
| `actionColumn` | `{ title?, width? }`, or `false` to disable the generated action column. |
| `formOptions` | Vben Form options for the search form. |
| `gridOptions` | vxe-grid options. `columns` are merged with the generated action column. |
| `gridEvents` | Typed vxe-grid events plus `onCheckboxChange(rows)`. |
| `showSearchForm` | Show or hide the search form. |
| `separator` | Search/table separator configuration. |
| `segmented` | `'card'`, `'zone'` or `false`. |
| `tableTitle` / `tableTitleHelp` | Table title and title help. |
| `formClass` | Search form surface class. |
| `class` | Outer component class. |
| `gridClass` | vxe-grid class. |

### Selection, checkbox and sorting

The table does not create a checkbox column automatically. Add one in `gridOptions.columns`:

```ts
gridOptions: {
  columns: [
    { type: 'checkbox', align: 'center' },
    { field: 'name', title: 'Name' },
  ],
}
```

Use `gridEvents.onCheckboxChange` to observe selected rows:

```ts
gridEvents: {
  onCheckboxChange(rows) {
    // rows: BookDto[]
  },
}
```

`onCheckboxChange` is a CRUD-specific event in addition to the normal vxe-grid events. It is called for `checkboxChange`, `checkboxAll`, and when the table clears its selection after a data change.

Selection behavior:

- selection is cleared whenever the table data changes (`dataChange`);
- `tableApi.delete` and `tableApi.deleteMany` refresh the table and therefore also clear the selection;
- `rowKey` must match the DTO's stable primary-key field for correct selection identity.

Sorting behavior:

- the table disables vxe-grid's automatic proxy sort query (`proxyConfig.sort: false`);
- with server-side pagination, `sortChange` calls `gridApi.query()` once;
- with client-side pagination, sorting stays local and does not trigger a request.

### Action column

When `actionColumn` is not `false`, an action column is appended:

- field: `action`
- fixed to the right
- `width` / `minWidth`: `150` by default
- rendered with `VbenTableAction`

The default actions are:

- **Edit** when `edit` is provided;
- **Delete** when `delete` is provided.

Custom actions are appended through `actions(row)`. Use `actionColumn: false` if you want to render the column yourself via the `#action` slot.

### Table API

```ts
const [Table, tableApi] = useAbpDataTable<BookDto>({ ... });
```

`tableApi` extends the Vben vxe-grid API with:

| Method            | Description                              |
| ----------------- | ---------------------------------------- |
| `refresh()`       | Reload the current query.                |
| `delete(dto)`     | Confirm and delete one row.              |
| `deleteMany(ids)` | Confirm and delete multiple rows.        |
| `edit(dto)`       | Invoke the configured `edit` callback.   |
| `query()`         | Run the underlying vxe-grid proxy query. |

All normal Vben vxe-grid API methods are still available.

### Slots

`AbpDataTable` keeps the vxe-grid slots, including:

- `#table-title`
- `#toolbar-actions`
- `#toolbar-tools`
- `#action`
- all vxe-grid column slots

```vue
<Table>
  <template #action="{ row }">
    <Button @click="modalApi.open(row)">Edit</Button>
  </template>
</Table>
```

Defining `#action` overrides the generated action cell, but the action column is still generated unless `actionColumn: false` is set.

## Editor modal and drawer

`useAbpEditorModal` and `useAbpEditorDrawer` share the same lifecycle, form behavior and options. Only the container API and a few container-specific slots differ.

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

### Modes and API

```ts
modalApi.open(); // create
modalApi.open(dto); // edit
modalApi.open(id); // edit by id, requires get()
modalApi.open(dto, 'view'); // view
modalApi.create(); // create
modalApi.update(dtoOrId); // edit
modalApi.view(dtoOrId); // view
await modalApi.refresh(); // reload the current DTO and re-apply the form
```

Rules:

- `open()` with no data enters create mode.
- `open(dto)` and `open(id)` enter edit mode.
- Passing `'view'` as the second argument enters read-only mode.
- Opening by id requires `get(id)`; otherwise the API reports an error notification.
- View mode disables the form and hides the confirm button.
- `refresh()` reloads the current DTO through `get` when available, then re-applies mode and form values.

### Options

| Option | Description |
| --- | --- |
| `formOptions` | Required Vben Form/editor form options. |
| `idKey` | Required. Returns the DTO primary key passed to `update` and `get`. |
| `create` | Create API. Receives encoded form values. |
| `update` | Update API. Receives `idKey(dto)` and encoded form values. |
| `get` | Get a DTO by id. Required for `open(id)`, `update(id)` and `view(id)`. |
| `refresh` | Called after a successful save. Usually `tableApi.refresh()`. |
| `titleKey` | Business label used in edit/view titles. |
| `modalOptions` | Extra Vben Modal props. |
| `drawerOptions` | Extra Vben Drawer props (drawer only). |
| `onOpen` | Called after the container opens and the form is mounted, before values are applied. |
| `onOpenChange` | Container open-state callback. |
| `defaultValues` | Default values for create mode; object or factory. |
| `title` | Fully custom title, receives mode and current DTO. |
| `description` | Custom description, receives mode and current DTO. |
| `onSuccess` | Called after save/refresh, before the container closes. |

`onOpen` receives:

```ts
{
  dto?: TDto;
  formApi: ExtendedFormApi<TFormValues>;
  mode: 'create' | 'edit' | 'view';
}
```

Use it for dynamic schema changes before the form values are reset.

### Modal API

The modal API includes the Vben Modal API plus:

| Method               | Description                                  |
| -------------------- | -------------------------------------------- |
| `open(data?, mode?)` | Open by DTO/id or create.                    |
| `create()`           | Open in create mode.                         |
| `update(dtoOrId)`    | Open in edit mode.                           |
| `view(dtoOrId)`      | Open in view mode.                           |
| `refresh()`          | Reload the current DTO and reapply the form. |

### Drawer API

`useAbpEditorDrawer` returns the same methods and uses `drawerOptions` instead of `modalOptions`:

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

`drawerApi` supports `open`, `create`, `update`, `view` and `refresh` with the same behavior as `modalApi`.

### Form slots

Slots starting with `form-` are forwarded to the internal Form:

```vue
<Modal>
  <template #form-name="{ modelValue, componentField }">
    <Input v-bind="componentField" />
  </template>

  <template #form-property-changes="{ values }">
    {{ values.propertyChanges?.length }}
  </template>

  <template #form-submit-before="{ formApi, values }">
    <!-- rendered before submit actions -->
  </template>

  <template #footer>
    <!-- normal Modal footer slot -->
  </template>
</Modal>
```

Rules:

- `#form-{field}` maps to Form slot `{field}`;
- kebab-case is supported: `#form-property-changes` maps to `propertyChanges`;
- `#form-default`, `#form-submit-before`, `#form-reset-before`, `#form-expand-before` and `#form-expand-after` map to Form action slots;
- other `#form-*` names map to the matching Form slot;
- slots without the `form-` prefix are passed to the Modal/Drawer container (`#footer`, `#title`, etc.).

Form slot props are typed from `VbenFormSlots<TFormValues>`. Drawer containers additionally support `#close-icon`.

### Tabbed forms

Provide `tabs` in `formOptions` and assign each schema item to a tab with `tabKey`:

```ts
const [Modal] = useAbpEditorModal<BookDto, BookForm>({
  idKey: (dto) => dto.id,
  formOptions: {
    tabs: [
      { key: 'basic', title: 'Basic' },
      { key: 'advanced', title: 'Advanced', disabled: false },
    ],
    schema: [
      { component: 'Input', fieldName: 'name', label: 'Name', tabKey: 'basic' },
      {
        component: 'Input',
        fieldName: 'description',
        label: 'Description',
        tabKey: 'advanced',
      },
    ],
  },
});
```

Rules:

- Tabs are rendered with `@vben-core/shadcn-ui` (`Tabs`, `TabsList`, `TabsTrigger`).
- `key` must be unique and match `schema.tabKey`.
- Schema items without `tabKey` use the first tab.
- Group schemas inherit the group's tab key for their children unless a child overrides it.
- A single Vben Form is used for all tabs. All fields stay mounted and are validated/submitted together; switching tabs only hides fields from other tabs.
- The active tab resets to the first tab when the editor opens.
- `formApi.setState()` and `formApi.updateSchema()` keep the tab decoration applied automatically.

### Unsaved changes

When the current form values differ from the values captured when the editor opened, closing asks for confirmation:

- only create/edit modes are checked;
- view mode never prompts;
- a successful save updates the baseline and closes without prompting;
- switching tabs does not prompt;
- the initial baseline is captured after `onOpen` and `formApi.reset`.

Default text keys:

- `crud.leaveConfirmTitle`
- `crud.unsavedChanges`

### Form values and codec

`onSubmit(values)` receives the submit values from Vben Form, so `create` and `update` receive codec-encoded data. Do not call `formApi.getValues()` again in `onSubmit`.

The unsaved-change baseline and current values also use `formApi.getValues()` so both sides use the same codec result.

## Types

All of the following are exported from the corresponding module (and from `@abp/components/crud`):

| Type | Purpose |
| --- | --- |
| `AbpRecord` | Base record type. |
| `AbpId` | `number \| string`. |
| `AbpIdOf<TDto>` | Infers the id type from `TDto.id`, falling back to `AbpId`. |
| `AbpRowKey<TDto>` | String field names of `TDto`, used by `rowKey`. |
| `AbpDataTableSortable` | `field`, `order`, and joined `sorting`. |
| `AbpDataTableLoadParams` | `pager`, `searchValues`, optional `sortable`. |
| `AbpDataTableResponseOptions` | Custom `list` / `total` paths. |
| `AbpDataTableGridEvents<TDto>` | vxe-grid events plus `onCheckboxChange`. |
| `AbpDataTableActionColumnOptions` | Generated action-column title/width. |
| `AbpDataTableOptions<TDto, TFormValues>` | Full table options. |
| `AbpDataTableApi<TDto>` | Table API including `delete`, `deleteMany`, `refresh`, `edit`. |
| `AbpDataTableComponentProps<TDto, TFormValues>` | Props accepted by the table component. |
| `AbpDataTableSlots<TDto>` | Table slots. |
| `AbpDataTableComponent<TDto, TFormValues>` | Typed table component. |
| `AbpEditorTab` | Tab `key`, `title`, optional `disabled`. |
| `AbpEditorFormSchema<TFormValues>` | Form schema with optional `tabKey`. |
| `AbpEditorFormOptions<TFormValues>` | Vben Form options plus `tabs`. |
| `AbpEditorMode` | `'create' \| 'edit' \| 'view'`. |
| `AbpEditorOpenContext<TDto, TFormValues>` | `{ dto, formApi, mode }`. |
| `AbpEditorModalOptions` / `AbpEditorModalApi` / `AbpEditorModalComponent` | Modal types. |
| `AbpEditorDrawerOptions` / `AbpEditorDrawerApi` / `AbpEditorDrawerComponent` | Drawer types. |

Aliases with container-specific names are also exported:

- `AbpEditorModalFormOptions`, `AbpEditorModalFormSlots`, `AbpEditorModalSlots`
- `AbpEditorDrawerFormOptions`, `AbpEditorDrawerFormSchema`, `AbpEditorDrawerTab`
- `AbpEditorDrawerMode`, `AbpEditorDrawerOpenContext`, `AbpEditorDrawerFormSlots`, `AbpEditorDrawerSlots`

`AbpIdOf` infers the id type from `TDto.id`. If the DTO has no `id`, it falls back to `number | string`. The table's `rowKey` is runtime configuration; if the primary key is not `id`, pass it explicitly:

```ts
useAbpDataTable<BookDto>({
  rowKey: 'uuid',
  delete: (dto) => deleteApi(dto.uuid),
  // ...
});
```

## Localization

CRUD defaults use the `crud` namespace from `@abp/components` locales:

| Key                          | Purpose                 |
| ---------------------------- | ----------------------- |
| `crud.actions`               | Action column title     |
| `crud.create`                | Create title            |
| `crud.edit`                  | Edit title/action       |
| `crud.view`                  | View title              |
| `crud.delete`                | Delete action           |
| `crud.saveSuccess`           | Save success message    |
| `crud.deleteSuccess`         | Delete success message  |
| `crud.confirmTitle`          | Confirm title           |
| `crud.deleteWarnMessage`     | Single-delete message   |
| `crud.deleteManyWarnMessage` | Bulk-delete message     |
| `crud.leaveConfirmTitle`     | Unsaved-changes title   |
| `crud.unsavedChanges`        | Unsaved-changes message |

The application must load `@abp/components/locales` through `loadComponentMessages`.
