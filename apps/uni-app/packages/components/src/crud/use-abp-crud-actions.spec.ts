import { describe, expect, it, vi } from 'vitest'
import type { AbpCrudConfirmDialogOptions } from './types'
import { useAbpCrudActions } from './use-abp-crud-actions'

vi.mock('@abp/i18n', () => ({
  useI18n: () => ({ t: (key: string) => key }),
}))

function setup() {
  const toast = {
    success: vi.fn<(options: { msg: string }) => void>(),
    error: vi.fn<(options: { msg: string }) => void>(),
  }
  const dialog = {
    confirm:
      vi.fn<
        (options: AbpCrudConfirmDialogOptions) => Promise<{ action: string }>
      >(),
  }
  const reload = vi.fn<() => Promise<void>>().mockResolvedValue(undefined)
  const actions = useAbpCrudActions({ toast, dialog, reload })
  return { actions, toast, dialog, reload }
}

describe('useAbpCrudActions', () => {
  it('confirms, runs an operation, shows success and reloads the list', async () => {
    const { actions, toast, dialog, reload } = setup()
    const action = vi.fn<() => Promise<void>>().mockResolvedValue(undefined)
    dialog.confirm.mockResolvedValueOnce({ action: 'confirm' })

    await expect(
      actions.confirmAndRun(
        { title: 'Delete', message: 'Delete this item?' },
        action,
        { successMessage: 'Deleted' },
      ),
    ).resolves.toBe(true)

    expect(dialog.confirm).toHaveBeenCalledWith({
      title: 'Delete',
      msg: 'Delete this item?',
      confirmButtonText: 'components.crud.confirm',
      cancelButtonText: 'components.crud.cancel',
    })
    expect(action).toHaveBeenCalledTimes(1)
    expect(toast.success).toHaveBeenCalledWith({ msg: 'Deleted' })
    expect(reload).toHaveBeenCalledTimes(1)
    expect(actions.operating.value).toBe(false)
  })

  it('does not run a cancelled operation', async () => {
    const { actions, toast, dialog, reload } = setup()
    const action = vi.fn<() => Promise<void>>().mockResolvedValue(undefined)
    dialog.confirm.mockResolvedValueOnce({ action: 'cancel' })

    await expect(
      actions.confirmAndRun({ message: 'Delete this item?' }, action),
    ).resolves.toBe(false)

    expect(action).not.toHaveBeenCalled()
    expect(toast.success).not.toHaveBeenCalled()
    expect(reload).not.toHaveBeenCalled()
  })

  it('reports the default failure message when an operation rejects', async () => {
    const { actions, toast, reload } = setup()
    const action = vi.fn<() => Promise<void>>().mockRejectedValue(new Error('failed'))

    await expect(actions.run(action)).resolves.toBe(false)

    expect(toast.error).toHaveBeenCalledWith({ msg: 'components.crud.operationFailed' })
    expect(reload).not.toHaveBeenCalled()
    expect(actions.operating.value).toBe(false)
  })
})
