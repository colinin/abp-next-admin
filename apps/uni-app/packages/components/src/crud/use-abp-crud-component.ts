import { useI18n } from '@abp/i18n'
import type { AbpValidationFormSchema } from '@abp/validation'
import { useDialog, useToast } from '@wot-ui/ui'
import {
  computed,
  defineComponent,
  h,
  onMounted,
  reactive,
  ref,
  shallowRef,
  toValue,
  unref,
} from 'vue'
import type { Component, ComputedRef, MaybeRefOrGetter, Ref } from 'vue'
import AbpCrudComponentView from './abp-crud-component.vue'
import { useAbpCrudActions } from './use-abp-crud-actions'
import type { UseAbpCrudActionsReturn } from './use-abp-crud-actions'
import { useAbpCrudForm } from './use-abp-crud-form'
import type { AbpCrudFormMessages, UseAbpCrudFormReturn } from './use-abp-crud-form'
import { useAbpCrudList } from './use-abp-crud-list'
import type {
  UseAbpCrudListOptions,
  UseAbpCrudListReturn,
} from './use-abp-crud-list'
import type {
  AbpCrudActionDialog,
  AbpCrudFormField,
  AbpCrudItemAction,
  AbpCrudNotifyToast,
  AbpCrudSortOption,
} from './types'

/** CRUD 表单配置。 */
export interface AbpCrudFormComponentOptions<TItem, TForm extends object> {
  /** 创建空表单，或根据编辑项生成表单初始值。 */
  createForm: (item?: TItem) => TForm
  /** 创建接口。 */
  create: (form: TForm) => Promise<unknown>
  /** 更新接口。 */
  update: (item: TItem, form: TForm) => Promise<unknown>
  /** 表单弹窗标题。 */
  title?: (item?: TItem) => string
  /** 表单字段，可根据当前编辑项动态生成。 */
  fields?: AbpCrudFormField[] | Ref<AbpCrudFormField[]> | ((item?: TItem) => AbpCrudFormField[])
  /** 表单校验规则，可根据当前编辑项动态生成。 */
  schema?:
    | AbpValidationFormSchema
    | Ref<AbpValidationFormSchema>
    | ((item?: TItem) => AbpValidationFormSchema)
  /** 打开表单前判断是否允许。 */
  canOpen?: () => boolean
  /** 提交成功后的刷新回调。 */
  afterSubmit?: () => Promise<void>
  messages?: AbpCrudFormMessages
}

/** 完整 CRUD 组件配置。 */
export interface UseAbpCrudComponentOptions<
  TItem,
  TForm extends object,
  TSortField extends string = string,
> extends UseAbpCrudListOptions<TItem, TSortField> {
  /** 搜索框占位文案。 */
  searchPlaceholder?: MaybeRefOrGetter<string>
  /** 可选排序字段。 */
  sortOptions?: MaybeRefOrGetter<AbpCrudSortOption<TSortField>[]>
  /** 列表项组件。 */
  itemComponent?: Component
  /** 列表项主键字段。 */
  itemKey?: string
  /** 列表项显示文本。 */
  itemLabel?: (item: TItem, index: number) => string
  /** 条目操作面板标题。 */
  itemTitle?: (item: TItem) => string
  /** 条目操作列表。 */
  itemActions?: (item: TItem, context: AbpCrudActionContext<TItem>) => AbpCrudItemAction[]
  /** 条目操作处理器。 */
  onItemAction?: (
    action: AbpCrudItemAction,
    item: TItem,
    context: AbpCrudActionContext<TItem>,
  ) => void | Promise<void>
  form: AbpCrudFormComponentOptions<TItem, TForm>
  /** 组件首次挂载时自动加载列表，默认 true。 */
  immediate?: boolean
}

/** 条目操作的共享上下文。 */
export interface AbpCrudActionContext<TItem> extends UseAbpCrudActionsReturn {
  readonly toast: AbpCrudNotifyToast
  readonly dialog: AbpCrudActionDialog
  readonly refresh: (showError?: boolean) => Promise<void>
  readonly openEdit: (item: TItem) => void
}

/** CRUD 组件共享状态与 API。 */
export interface AbpCrudApi<
  TItem,
  TForm extends object,
  TSortField extends string = string,
> extends UseAbpCrudListReturn<TItem, TSortField>,
    UseAbpCrudFormReturn<TItem>,
    UseAbpCrudActionsReturn {
  /** 当前表单数据。 */
  readonly form: TForm
  /** 当前打开操作的条目。 */
  readonly activeItem: Ref<TItem | undefined>
  /** 当前条目的可用操作。 */
  readonly activeActions: ComputedRef<AbpCrudItemAction[]>
  /** 当前条目的操作面板标题。 */
  readonly activeItemTitle: ComputedRef<string>
  /** 操作面板是否显示。 */
  readonly actionsVisible: Ref<boolean>
  /** 排序字段选项。 */
  readonly sortOptions: ComputedRef<AbpCrudSortOption<TSortField>[]>
  /** 搜索框占位文案。 */
  readonly searchPlaceholder: ComputedRef<string>
  /** 表单弹窗标题。 */
  readonly formTitle: ComputedRef<string>
  /** 表单字段配置。 */
  readonly formFields: ComputedRef<AbpCrudFormField[]>
  /** 表单校验规则。 */
  readonly formSchema: ComputedRef<AbpValidationFormSchema | undefined>
  /** 通知提示。 */
  readonly toast: AbpCrudNotifyToast
  /** 对话框。 */
  readonly dialog: AbpCrudActionDialog
  /** 打开条目操作面板。 */
  readonly openActions: (item: TItem) => void
  /** 关闭条目操作面板。 */
  readonly closeActions: () => void
  /** 执行选中的条目操作。 */
  readonly handleAction: (action: AbpCrudItemAction) => Promise<void>
}

/** useAbpCrudComponent 的返回值。 */
export type UseAbpCrudComponentReturn<
  TItem,
  TForm extends object,
  TSortField extends string = string,
> = readonly [Component, AbpCrudApi<TItem, TForm, TSortField>]

let crudInstanceCount = 0

function createWidgetSelector(name: string): string {
  crudInstanceCount += 1
  return `abp-crud:${crudInstanceCount}:${name}`
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}

function defaultItemTitle<TItem>(options: {
  itemLabel?: (item: TItem, index: number) => string
  itemTitle?: (item: TItem) => string
}, item: TItem): string {
  if (options.itemTitle) {
    return options.itemTitle(item)
  }
  if (options.itemLabel) {
    return options.itemLabel(item, 0)
  }
  if (isRecord(item)) {
    for (const key of ['title', 'name', 'userName', 'displayName']) {
      const value = item[key]
      if (typeof value === 'string' && value) {
        return value
      }
    }
  }
  return ''
}

function resolveFormFields<TItem>(
  value:
    | AbpCrudFormField[]
    | Ref<AbpCrudFormField[]>
    | ((item?: TItem) => AbpCrudFormField[])
    | undefined,
  item: TItem | undefined,
): AbpCrudFormField[] {
  if (value === undefined) {
    return []
  }
  return typeof value === 'function' ? value(item) : (unref(value) ?? [])
}

function resolveFormSchema<TItem>(
  value:
    | AbpValidationFormSchema
    | Ref<AbpValidationFormSchema>
    | ((item?: TItem) => AbpValidationFormSchema)
    | undefined,
  item: TItem | undefined,
): AbpValidationFormSchema | undefined {
  if (value === undefined) {
    return undefined
  }
  return typeof value === 'function' ? value(item) : unref(value)
}

/**
 * 创建完整的 CRUD 组件与 API。
 * 调用方只需要渲染返回的组件，通过 API 处理新增、编辑、刷新和条目操作。
 */
export function useAbpCrudComponent<
  TItem,
  TForm extends object = any,
  TSortField extends string = string,
>(
  options: UseAbpCrudComponentOptions<TItem, TForm, TSortField>,
): UseAbpCrudComponentReturn<TItem, TForm, TSortField> {
  const { t } = useI18n()
  const toastSelector = createWidgetSelector('toast')
  const dialogSelector = createWidgetSelector('dialog')
  const toast: AbpCrudNotifyToast = useToast(toastSelector)
  const dialog: AbpCrudActionDialog = useDialog(dialogSelector)

  const list = useAbpCrudList<TItem, TSortField>({
    fetchPage: options.fetchPage,
    pageSize: options.pageSize,
    sortFields: options.sortFields,
    defaultSortField: options.defaultSortField,
    onLoadError:
      options.onLoadError ??
      ((message: string) => {
        toast.error({ msg: message })
      }),
  })

  const actions = useAbpCrudActions({
    toast,
    dialog,
    reload: () => list.refresh(false),
  })

  // oxlint-disable-next-line typescript/no-unsafe-type-assertion -- reactive() preserves the form shape.
  const form = reactive(options.form.createForm()) as TForm
  const formApi = useAbpCrudForm<TItem, TForm>({
    form,
    createForm: options.form.createForm,
    create: options.form.create,
    update: options.form.update,
    toast,
    canOpen: () => !actions.operating.value && options.form.canOpen?.() !== false,
    afterSubmit: options.form.afterSubmit ?? (() => list.refresh(false)),
    messages: options.form.messages,
  })

  const activeItem = shallowRef<TItem>()
  const actionsVisible = ref(false)
  const actionContext: AbpCrudActionContext<TItem> = {
    operating: actions.operating,
    confirm: actions.confirm,
    run: actions.run,
    confirmAndRun: actions.confirmAndRun,
    toast,
    dialog,
    refresh: list.refresh,
    openEdit: formApi.openEdit,
  }

  const activeActions = computed(() => {
    if (activeItem.value === undefined || !options.itemActions) {
      return []
    }
    return options.itemActions(activeItem.value, actionContext)
  })

  const activeItemTitle = computed(() =>
    activeItem.value === undefined ? '' : defaultItemTitle(options, activeItem.value),
  )
  const sortOptions = computed(() => toValue(options.sortOptions) ?? [])
  const searchPlaceholder = computed(
    () => toValue(options.searchPlaceholder) ?? t('components.crud.searchPlaceholder'),
  )
  const formTitle = computed(
    () =>
      options.form.title?.(formApi.editingItem.value) ??
      t(formApi.editingItem.value ? 'components.crud.edit' : 'components.crud.create'),
  )
  const formFields = computed(() =>
    resolveFormFields(options.form.fields, formApi.editingItem.value),
  )
  const formSchema = computed(() =>
    resolveFormSchema(options.form.schema, formApi.editingItem.value),
  )

  function openActions(item: TItem): void {
    if (actions.operating.value) {
      return
    }
    activeItem.value = item
    if (activeActions.value.length === 0) {
      toast.info({ msg: t('components.crud.noActions') })
      return
    }
    actionsVisible.value = true
  }

  function closeActions(): void {
    actionsVisible.value = false
  }

  async function handleAction(action: AbpCrudItemAction): Promise<void> {
    actionsVisible.value = false
    const item = activeItem.value
    if (item === undefined || actions.operating.value) {
      return
    }
    await options.onItemAction?.(action, item, actionContext)
  }

  const api: AbpCrudApi<TItem, TForm, TSortField> = {
    ...list,
    ...formApi,
    ...actions,
    form,
    activeItem,
    activeActions,
    activeItemTitle,
    actionsVisible,
    sortOptions,
    searchPlaceholder,
    formTitle,
    formFields,
    formSchema,
    toast,
    dialog,
    openActions,
    closeActions,
    handleAction,
  }

  const AbpCrudComponent = defineComponent({
    name: 'AbpCrudComponent',
    inheritAttrs: false,
    setup(_, { attrs, slots }) {
      onMounted(() => {
        if (options.immediate !== false) {
          void list.refresh()
        }
      })
      return () =>
        h(
          AbpCrudComponentView,
          {
            ...attrs,
            api,
            itemComponent: options.itemComponent,
            itemKey: options.itemKey,
            itemLabel: options.itemLabel,
            itemSelect: openActions,
            toastSelector,
            dialogSelector,
          },
          slots,
        )
    },
  })

  return [AbpCrudComponent, api] as const
}
