import { reactive } from 'vue'
import { describe, expect, it, vi } from 'vitest'
import { useAbpCrudForm } from './use-abp-crud-form'

vi.mock('@abp/i18n', () => ({
  useI18n: () => ({ t: (key: string) => key }),
}))

interface TestItem {
  id: string
  name: string
}

interface TestForm {
  name: string
}

function setup() {
  const form = reactive<TestForm>({ name: '' })
  const toast = {
    success: vi.fn<(options: { msg: string }) => void>(),
    error: vi.fn<(options: { msg: string }) => void>(),
  }
  const create = vi.fn<(form: TestForm) => Promise<unknown>>().mockResolvedValue(undefined)
  const update =
    vi.fn<(item: TestItem, form: TestForm) => Promise<unknown>>().mockResolvedValue(undefined)
  const afterSubmit = vi.fn<() => Promise<void>>().mockResolvedValue(undefined)
  const crudForm = useAbpCrudForm<TestItem, TestForm>({
    form,
    createForm: (item) => ({ name: item?.name ?? '' }),
    create,
    update,
    toast,
    afterSubmit,
  })
  return { crudForm, form, create, update, afterSubmit, toast }
}

describe('useAbpCrudForm', () => {
  it('opens a create form and submits through create', async () => {
    const { crudForm, form, create, afterSubmit, toast } = setup()

    crudForm.openCreate()
    expect(crudForm.formVisible.value).toBe(true)
    expect(crudForm.editingItem.value).toBeUndefined()
    expect(form.name).toBe('')

    form.name = 'Audit'
    await crudForm.submitForm()

    expect(create).toHaveBeenCalledWith(form)
    expect(toast.success).toHaveBeenCalledWith({ msg: 'components.crud.createSuccess' })
    expect(crudForm.formVisible.value).toBe(false)
    expect(afterSubmit).toHaveBeenCalledTimes(1)
  })

  it('loads the item into the form and submits through update', async () => {
    const { crudForm, form, update, toast } = setup()
    const item = { id: '1', name: 'Admin' }

    crudForm.openEdit(item)
    expect(crudForm.editingItem.value).toBe(item)
    expect(form.name).toBe('Admin')

    await crudForm.submitForm()

    expect(update).toHaveBeenCalledWith(item, form)
    expect(toast.success).toHaveBeenCalledWith({ msg: 'components.crud.updateSuccess' })
  })

  it('keeps the form open and reports the default failure on save error', async () => {
    const { crudForm, create, toast, afterSubmit } = setup()
    create.mockRejectedValueOnce(new Error('failed'))

    crudForm.openCreate()
    await crudForm.submitForm()

    expect(toast.error).toHaveBeenCalledWith({ msg: 'components.crud.saveFailed' })
    expect(crudForm.formVisible.value).toBe(true)
    expect(crudForm.saving.value).toBe(false)
    expect(afterSubmit).not.toHaveBeenCalled()
  })
})
