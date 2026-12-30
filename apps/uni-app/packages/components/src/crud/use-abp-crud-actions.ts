import { useI18n } from '@abp/i18n'
import { ref } from 'vue'
import type { Ref } from 'vue'
import type {
  AbpCrudConfirmOptions,
  AbpCrudDialog,
  AbpCrudToast,
} from './types'

/** 通用操作执行参数。 */
export interface AbpCrudRunOptions {
  successMessage?: string
  errorMessage?: string
  /** 成功后是否调用 reload，默认 true。 */
  refresh?: boolean
}

/** 通用操作配置。 */
export interface UseAbpCrudActionsOptions {
  /** 成功和失败提示。 */
  toast: AbpCrudToast
  /** 确认对话框。 */
  dialog: AbpCrudDialog
  /** 操作成功后的刷新回调。 */
  reload?: () => Promise<void>
}

/** 通用操作状态与方法。 */
export interface UseAbpCrudActionsReturn {
  /** 是否有操作正在执行。 */
  readonly operating: Ref<boolean>
  /** 打开确认对话框。 */
  readonly confirm: (options: AbpCrudConfirmOptions) => Promise<boolean>
  /** 执行操作并显示结果提示。 */
  readonly run: (
    action: () => Promise<unknown>,
    options?: AbpCrudRunOptions,
  ) => Promise<boolean>
  /** 确认后执行操作。 */
  readonly confirmAndRun: (
    confirmOptions: AbpCrudConfirmOptions,
    action: () => Promise<unknown>,
    options?: AbpCrudRunOptions,
  ) => Promise<boolean>
}

/**
 * 通用 CRUD 操作逻辑：确认弹窗、防重复提交、成功/失败提示和操作后刷新。
 */
export function useAbpCrudActions(options: UseAbpCrudActionsOptions): UseAbpCrudActionsReturn {
  const { t } = useI18n()
  const operating = ref(false)

  async function confirm(confirmOptions: AbpCrudConfirmOptions): Promise<boolean> {
    try {
      const result = await options.dialog.confirm({
        title: confirmOptions.title,
        msg: confirmOptions.message,
        confirmButtonText: confirmOptions.confirmText ?? t('components.crud.confirm'),
        cancelButtonText: confirmOptions.cancelText ?? t('components.crud.cancel'),
      })
      return result.action === 'confirm'
    } catch {
      return false
    }
  }

  async function run(
    action: () => Promise<unknown>,
    runOptions: AbpCrudRunOptions = {},
  ): Promise<boolean> {
    if (operating.value) {
      return false
    }
    operating.value = true
    try {
      await action()
      if (runOptions.successMessage) {
        options.toast.success({ msg: runOptions.successMessage })
      }
      if (runOptions.refresh !== false) {
        await options.reload?.()
      }
      return true
    } catch {
      options.toast.error({
        msg: runOptions.errorMessage ?? t('components.crud.operationFailed'),
      })
      return false
    } finally {
      operating.value = false
    }
  }

  async function confirmAndRun(
    confirmOptions: AbpCrudConfirmOptions,
    action: () => Promise<unknown>,
    runOptions?: AbpCrudRunOptions,
  ): Promise<boolean> {
    if (operating.value || !(await confirm(confirmOptions))) {
      return false
    }
    return run(action, runOptions)
  }

  return {
    operating,
    confirm,
    run,
    confirmAndRun,
  }
}
