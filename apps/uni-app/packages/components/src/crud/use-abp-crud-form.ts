import { useI18n } from '@abp/i18n'
import { ref, shallowRef } from 'vue'
import type { Ref } from 'vue'
import type { AbpCrudToast } from './types'

/** 表单提交结果文案。 */
export interface AbpCrudFormMessages {
  createSuccess?: string
  updateSuccess?: string
  saveFailed?: string
}

/** 通用表单配置。 */
export interface UseAbpCrudFormOptions<TItem, TForm extends object> {
  /** 页面持有并绑定到表单的响应式数据。 */
  form: TForm
  /** 创建空表单，或根据编辑项生成初始值。 */
  createForm: (item?: TItem) => TForm
  /** 创建接口。 */
  create: (form: TForm) => Promise<unknown>
  /** 更新接口。 */
  update: (item: TItem, form: TForm) => Promise<unknown>
  /** 提交结果提示。 */
  toast: AbpCrudToast
  /** 打开弹窗前判断是否允许。 */
  canOpen?: () => boolean
  /** 提交成功后的刷新回调。 */
  afterSubmit?: () => Promise<void>
  messages?: AbpCrudFormMessages
}

/** 通用表单状态与方法。 */
export interface UseAbpCrudFormReturn<TItem> {
  /** 表单弹窗是否显示。 */
  readonly formVisible: Ref<boolean>
  /** 正在编辑的条目。 */
  readonly editingItem: Ref<TItem | undefined>
  /** 是否正在保存。 */
  readonly saving: Ref<boolean>
  /** 打开新建表单。 */
  readonly openCreate: () => void
  /** 打开编辑表单。 */
  readonly openEdit: (item: TItem) => void
  /** 关闭表单。 */
  readonly closeForm: () => void
  /** 提交表单。 */
  readonly submitForm: () => Promise<void>
}

/**
 * 通用 CRUD 表单流程：创建/编辑弹窗状态、提交防重、保存提示和提交后刷新。
 */
export function useAbpCrudForm<TItem, TForm extends object>(
  options: UseAbpCrudFormOptions<TItem, TForm>,
): UseAbpCrudFormReturn<TItem> {
  const { t } = useI18n()
  const formVisible = ref(false)
  const editingItem: Ref<TItem | undefined> = shallowRef<TItem>()
  const saving = ref(false)

  function canOpen(): boolean {
    return !saving.value && options.canOpen?.() !== false
  }

  function openCreate(): void {
    if (!canOpen()) {
      return
    }
    editingItem.value = undefined
    Object.assign(options.form, options.createForm())
    formVisible.value = true
  }

  function openEdit(item: TItem): void {
    if (!canOpen()) {
      return
    }
    editingItem.value = item
    Object.assign(options.form, options.createForm(item))
    formVisible.value = true
  }

  function closeForm(): void {
    if (!saving.value) {
      formVisible.value = false
    }
  }

  async function submitForm(): Promise<void> {
    if (saving.value) {
      return
    }
    const editing = editingItem.value
    saving.value = true
    try {
      if (editing) {
        await options.update(editing, options.form)
        options.toast.success({
          msg: options.messages?.updateSuccess ?? t('components.crud.updateSuccess'),
        })
      } else {
        await options.create(options.form)
        options.toast.success({
          msg: options.messages?.createSuccess ?? t('components.crud.createSuccess'),
        })
      }
      formVisible.value = false
      await options.afterSubmit?.()
    } catch {
      options.toast.error({
        msg: options.messages?.saveFailed ?? t('components.crud.saveFailed'),
      })
    } finally {
      saving.value = false
    }
  }

  return {
    formVisible,
    editingItem,
    saving,
    openCreate,
    openEdit,
    closeForm,
    submitForm,
  }
}
