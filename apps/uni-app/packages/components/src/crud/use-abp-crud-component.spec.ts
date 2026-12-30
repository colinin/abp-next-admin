import { beforeEach, describe, expect, it, vi } from 'vitest'
import type { AbpCrudListQuery, AbpCrudPageResult } from './types'
import { useAbpCrudComponent } from './use-abp-crud-component'

vi.mock('@abp/i18n', () => ({
  useI18n: () => ({ t: (key: string) => key }),
}))

const uiMocks = vi.hoisted(() => {
  const toast = {
    success: vi.fn<(options: { msg: string }) => void>(),
    error: vi.fn<(options: { msg: string }) => void>(),
    info: vi.fn<(options: { msg: string }) => void>(),
    warning: vi.fn<(options: { msg: string }) => void>(),
  }
  const dialog = {
    confirm: vi.fn<(...args: unknown[]) => Promise<{ action: string }>>(),
    prompt: vi.fn<
      (...args: unknown[]) => Promise<{ action: string; value?: string | number }>
    >(),
  }
  return {
    toast,
    dialog,
    useToast: vi.fn<(selector?: string) => typeof toast>((_selector) => toast),
    useDialog: vi.fn<(selector?: string) => typeof dialog>((_selector) => dialog),
  }
})

vi.mock('@wot-ui/ui', () => ({
  useToast: uiMocks.useToast,
  useDialog: uiMocks.useDialog,
}))

interface TestItem {
  id: string
  name: string
}

interface TestForm {
  name: string
}

function setup() {
  const fetchPage =
    vi.fn<(query: AbpCrudListQuery) => Promise<AbpCrudPageResult<TestItem>>>()
  const create = vi.fn<(form: TestForm) => Promise<unknown>>()
  const update = vi.fn<(item: TestItem, form: TestForm) => Promise<unknown>>()
  const [component, api] = useAbpCrudComponent<TestItem>({
    fetchPage,
    pageSize: 2,
    sortFields: ['name'],
    defaultSortField: 'name',
    itemTitle: (item) => item.name,
    itemActions: (item) => [{ key: 'edit', name: `Edit ${item.name}` }],
    onItemAction: (action, item, context) => {
      if (action.key === 'edit') {
        context.openEdit(item)
      }
    },
    form: {
      createForm: (item) => ({ name: item?.name ?? '' }),
      create,
      update,
    },
  })
  return { api, component, create, update, fetchPage }
}

describe('useAbpCrudComponent', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('returns a component and exposes list, form and notification APIs', async () => {
    const { api, component, create, fetchPage } = setup()
    const item: TestItem = { id: '1', name: 'Alpha' }
    fetchPage.mockResolvedValue({ totalCount: 1, items: [item] })
    create.mockResolvedValue(undefined)

    expect(component).toBeDefined()
    await api.refresh()
    expect(api.items.value).toEqual([item])

    api.searchInput.value = '  alpha  '
    await api.search()
    expect(fetchPage.mock.calls[1]?.[0]).toMatchObject({
      filter: 'alpha',
      skipCount: 0,
      maxResultCount: 2,
    })

    api.openCreate()
    expect(api.formVisible.value).toBe(true)
    expect(api.form.name).toBe('')
    api.form.name = 'Beta'
    await api.submitForm()
    expect(create).toHaveBeenCalledTimes(1)
    expect(uiMocks.toast.success).toHaveBeenCalledWith({
      msg: 'components.crud.createSuccess',
    })
    expect(api.formVisible.value).toBe(false)
  })

  it('opens the action sheet and dispatches the selected action', async () => {
    const { api } = setup()
    const item: TestItem = { id: '1', name: 'Alpha' }

    api.openActions(item)
    expect(api.actionsVisible.value).toBe(true)
    expect(api.activeItemTitle.value).toBe('Alpha')
    expect(api.activeActions.value[0]?.key).toBe('edit')

    const action = api.activeActions.value[0]
    expect(action).toBeDefined()
    if (!action) {
      return
    }
    await api.handleAction(action)

    expect(api.actionsVisible.value).toBe(false)
    expect(api.formVisible.value).toBe(true)
    expect(api.editingItem.value).toEqual(item)
    expect(api.form.name).toBe('Alpha')
  })
})
