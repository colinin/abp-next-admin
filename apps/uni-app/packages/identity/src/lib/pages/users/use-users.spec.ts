/* oxlint-disable typescript/no-unsafe-type-assertion -- Narrow injection-token test doubles are intentional in this spec. */
import { useAbpCrudComponent } from '@abp/components'
import { ABP_CONFIG_STATE, ABP_PERMISSION, container } from '@abp/core'
import type {
  AbpConfigStateService,
  AbpPermissionService,
  ListResultDto,
  PagedResultDto,
} from '@abp/core'
import { computed } from 'vue'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type {
  AbpIdentityRoleDto,
  AbpIdentityUserDto,
  AbpIdentityUserGetListInput,
  AbpIdentityUserUpdateRolesDto,
} from '../../models'
import type { AbpIdentityUserService } from '../../services'
import { ABP_IDENTITY_USER } from '../../tokens'
import { useUsers } from './use-users'
import type { AbpIdentityUserFormModel } from './user-form'

vi.mock('@abp/i18n', () => ({
  useI18n: () => ({ t: (key: string) => key }),
}))

const uiMocks = vi.hoisted(() => {
  const toast = {
    success: vi.fn<(options: { msg: string }) => void>(),
    error: vi.fn<(options: { msg: string }) => void>(),
    warning: vi.fn<(options: { msg: string }) => void>(),
    info: vi.fn<(options: { msg: string }) => void>(),
  }
  const dialog = {
    confirm:
      vi.fn<
        (...args: unknown[]) => Promise<{ action: 'confirm' | 'cancel'; value?: string | number }>
      >(),
    prompt:
      vi.fn<
        (...args: unknown[]) => Promise<{ action: 'confirm' | 'cancel'; value?: string | number }>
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

const validationMocks = vi.hoisted(() => ({
  fieldRequired: vi.fn<(...args: unknown[]) => unknown>(),
  fieldDoNotValidEmailAddress: vi.fn<(...args: unknown[]) => unknown>(),
  createFormSchema: vi.fn<(schema: Record<string, unknown>) => Record<string, unknown>>(),
  validateValue: vi.fn<(...args: unknown[]) => Promise<unknown>>(),
}))

vi.mock('@abp/validation', () => ({
  useValidation: () => validationMocks,
}))

function createUser(id: string, userName: string): AbpIdentityUserDto {
  return {
    id,
    userName,
    email: `${userName}@example.com`,
    emailConfirmed: true,
    phoneNumberConfirmed: false,
    isActive: true,
    lockoutEnabled: true,
    accessFailedCount: 0,
    concurrencyStamp: `stamp-${id}`,
    entityVersion: 1,
    extraProperties: {},
  }
}

function createRole(name: string): AbpIdentityRoleDto {
  return {
    id: `role-${name}`,
    name,
    isDefault: false,
    isStatic: false,
    isPublic: true,
    concurrencyStamp: `stamp-${name}`,
    creationTime: '2026-01-01T00:00:00Z',
  }
}

function setup() {
  const getList =
    vi.fn<(input?: AbpIdentityUserGetListInput) => Promise<PagedResultDto<AbpIdentityUserDto>>>()
  const createUserService = vi.fn<(input: unknown) => Promise<unknown>>()
  const updateUserService = vi.fn<(id: string, input: unknown) => Promise<unknown>>()
  const deleteUser = vi.fn<(id: string) => Promise<void>>()
  const getRoles = vi.fn<(id: string) => Promise<ListResultDto<AbpIdentityRoleDto>>>()
  const getAssignableRoles = vi.fn<() => Promise<ListResultDto<AbpIdentityRoleDto>>>()
  const updateRoles =
    vi.fn<(id: string, input: AbpIdentityUserUpdateRolesDto) => Promise<void>>()
  const userService = {
    getList,
    create: createUserService,
    update: updateUserService,
    delete: deleteUser,
    getRoles,
    getAssignableRoles,
    updateRoles,
  } as unknown as AbpIdentityUserService
  const permissionService = {
    getGrantedPolicy$: () => computed(() => true),
  } as unknown as AbpPermissionService
  const configState = {
    getOne$: () => computed(() => undefined),
  } as unknown as AbpConfigStateService
  container.registerInstance(ABP_IDENTITY_USER, userService)
  container.registerInstance(ABP_PERMISSION, permissionService)
  container.registerInstance(ABP_CONFIG_STATE, configState)

  const {
    canCreate,
    options,
    roleVisible,
    roleLoading,
    roleColumns,
    roleNames,
    roleTitle,
    rolePickerKey,
    submitUserRoles,
  } = useUsers()
  const [component, api] = useAbpCrudComponent<
    AbpIdentityUserDto,
    AbpIdentityUserFormModel
  >(options)

  return {
    users: api,
    component,
    canCreate,
    getList,
    createUserService,
    updateUserService,
    deleteUser,
    getRoles,
    getAssignableRoles,
    updateRoles,
    roles: {
      visible: roleVisible,
      loading: roleLoading,
      columns: roleColumns,
      names: roleNames,
      title: roleTitle,
      pickerKey: rolePickerKey,
      submit: submitUserRoles,
    },
    toast: uiMocks.toast,
    dialog: uiMocks.dialog,
    useToast: uiMocks.useToast,
    useDialog: uiMocks.useDialog,
  }
}

describe('useUsers', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    container.reset()
    vi.stubGlobal('getCurrentPages', () => [])
  })

  afterEach(() => {
    container.reset()
    vi.unstubAllGlobals()
  })

  it('returns the CRUD component and creates its own toast and dialog state', () => {
    const { component, useToast, useDialog, canCreate } = setup()

    expect(component).toBeDefined()
    expect(canCreate.value).toBe(true)
    expect(useToast).toHaveBeenCalledTimes(1)
    expect(useDialog).toHaveBeenCalledTimes(1)
  })

  it('loads filtered users in pages of ten and changes page', async () => {
    const { users, getList } = setup()
    getList
      .mockResolvedValueOnce({
        totalCount: 12,
        items: [
          createUser('1', 'admin'),
          createUser('2', 'alice'),
          createUser('3', 'bob'),
          createUser('4', 'carol'),
          createUser('5', 'dave'),
          createUser('6', 'erin'),
          createUser('7', 'frank'),
          createUser('8', 'grace'),
          createUser('9', 'heidi'),
          createUser('10', 'ivan'),
        ],
      })
      .mockResolvedValueOnce({
        totalCount: 12,
        items: [createUser('11', 'judy'), createUser('12', 'kate')],
      })

    users.searchInput.value = '  a  '
    await users.search()

    expect(getList.mock.calls[0]?.[0]).toEqual({
      filter: 'a',
      skipCount: 0,
      maxResultCount: 10,
    })
    expect(getList.mock.calls[0]?.[0]).not.toHaveProperty('sorting')
    expect(users.items.value.map(({ id }) => id)).toEqual([
      '1',
      '2',
      '3',
      '4',
      '5',
      '6',
      '7',
      '8',
      '9',
      '10',
    ])
    expect(users.totalCount.value).toBe(12)
    expect(users.currentPage.value).toBe(1)
    expect(users.pageSize).toBe(10)

    await users.changePage(2)

    expect(getList.mock.calls[1]?.[0]).toEqual({
      filter: 'a',
      skipCount: 10,
      maxResultCount: 10,
    })
    expect(users.items.value.map(({ id }) => id)).toEqual(['11', '12'])
    expect(users.currentPage.value).toBe(2)

    await users.changePage(99)
    expect(getList).toHaveBeenCalledTimes(2)
  })

  it('does not sort by default and applies the selected field and direction', async () => {
    const { users, getList } = setup()
    getList.mockResolvedValue({
      totalCount: 12,
      items: [createUser('1', 'admin')],
    })

    await users.refresh()
    expect(getList.mock.calls[0]?.[0]).not.toHaveProperty('sorting')
    expect(users.sortField.value).toBe('userName')
    expect(users.sortDirection.value).toBe(0)

    await users.changePage(2)
    expect(users.currentPage.value).toBe(2)
    expect(getList.mock.calls[1]?.[0]).not.toHaveProperty('sorting')

    await users.setSortField('name')
    expect(getList).toHaveBeenCalledTimes(2)
    expect(users.sortField.value).toBe('name')
    expect(users.sortDirection.value).toBe(0)
    expect(users.currentPage.value).toBe(2)

    await users.setSortDirection(1)
    expect(getList).toHaveBeenCalledTimes(3)
    expect(getList.mock.calls[2]?.[0]).toMatchObject({
      sorting: 'name asc',
      skipCount: 0,
      maxResultCount: 10,
    })
    expect(users.currentPage.value).toBe(1)
    expect(users.sortDirection.value).toBe(1)

    await users.setSortField('creationTime')
    expect(getList.mock.calls[3]?.[0]).toMatchObject({
      sorting: 'creationTime asc',
      skipCount: 0,
      maxResultCount: 10,
    })

    await users.setSortDirection(-1)
    expect(getList.mock.calls[4]?.[0]).toMatchObject({
      sorting: 'creationTime desc',
      skipCount: 0,
      maxResultCount: 10,
    })

    await users.setSortDirection(0)
    expect(getList.mock.calls[5]?.[0]).not.toHaveProperty('sorting')
    expect(getList.mock.calls[5]?.[0]).toMatchObject({
      skipCount: 0,
      maxResultCount: 10,
    })
  })

  it('falls back to the previous page when the last page becomes empty', async () => {
    const { users, getList } = setup()
    const pageOne = [
      createUser('1', 'admin'),
      createUser('2', 'alice'),
      createUser('3', 'bob'),
      createUser('4', 'carol'),
      createUser('5', 'dave'),
      createUser('6', 'erin'),
      createUser('7', 'frank'),
      createUser('8', 'grace'),
      createUser('9', 'heidi'),
      createUser('10', 'ivan'),
    ]
    getList
      .mockResolvedValueOnce({ totalCount: 11, items: pageOne })
      .mockResolvedValueOnce({ totalCount: 11, items: [createUser('11', 'judy')] })
      .mockResolvedValueOnce({ totalCount: 10, items: [] })
      .mockResolvedValueOnce({ totalCount: 10, items: pageOne })

    await users.refresh()
    await users.changePage(2)
    expect(users.currentPage.value).toBe(2)

    await users.refresh(false)

    expect(users.currentPage.value).toBe(1)
    expect(users.items.value).toEqual(pageOne)
    expect(getList.mock.calls.map(([input]) => input?.skipCount)).toEqual([0, 10, 10, 0])
  })

  it('shows the granted actions for the active user', () => {
    const { users } = setup()

    users.openActions(createUser('1', 'admin'))

    expect(users.actionsVisible.value).toBe(true)
    expect(users.activeItemTitle.value).toBe('admin')
    expect(users.activeActions.value.map(({ key }) => key)).toEqual([
      'edit',
      'roles',
      'toggle-active',
      'lock',
      'reset-password',
      'delete',
    ])
  })

  it('loads assignable roles and preserves assigned roles that cannot be assigned', async () => {
    const { users, roles, getRoles, getAssignableRoles } = setup()
    const user = createUser('1', 'admin')
    getRoles.mockResolvedValue({
      items: [createRole('admin'), createRole('legacy')],
    })
    getAssignableRoles.mockResolvedValue({
      items: [createRole('admin'), createRole('editor')],
    })

    users.openActions(user)
    await users.handleAction({ key: 'roles', name: 'roles' })

    expect(getRoles).toHaveBeenCalledWith('1')
    expect(getAssignableRoles).toHaveBeenCalledTimes(1)
    expect(roles.visible.value).toBe(true)
    expect(roles.loading.value).toBe(false)
    expect(roles.title.value).toBe('identity.users.roleTitle · admin')
    expect(roles.columns.value).toEqual([
      { label: 'admin', value: 'admin' },
      { label: 'editor', value: 'editor' },
      { label: 'legacy', value: 'legacy', disabled: true },
    ])
    expect(roles.names.value).toEqual(['admin', 'legacy'])
  })

  it('updates the selected roles and refreshes the user list', async () => {
    const { users, roles, getList, getRoles, getAssignableRoles, updateRoles, toast } = setup()
    const user = createUser('1', 'admin')
    getRoles.mockResolvedValue({ items: [createRole('admin')] })
    getAssignableRoles.mockResolvedValue({
      items: [createRole('admin'), createRole('editor')],
    })
    getList.mockResolvedValue({ totalCount: 0, items: [] })
    updateRoles.mockResolvedValue(undefined)

    users.openActions(user)
    await users.handleAction({ key: 'roles', name: 'roles' })
    roles.names.value = ['admin', 'editor']
    await roles.submit()

    expect(updateRoles).toHaveBeenCalledWith('1', {
      roleNames: ['admin', 'editor'],
    })
    expect(toast.success).toHaveBeenCalledWith({ msg: 'identity.users.roleSuccess' })
    expect(getList).toHaveBeenCalledTimes(1)
  })

  it('closes the role picker and reports a role load failure', async () => {
    const { users, roles, getRoles, getAssignableRoles, toast } = setup()
    const user = createUser('1', 'admin')
    getRoles.mockRejectedValue(new Error('load failed'))
    getAssignableRoles.mockResolvedValue({ items: [] })

    users.openActions(user)
    await users.handleAction({ key: 'roles', name: 'roles' })

    expect(roles.visible.value).toBe(false)
    expect(toast.error).toHaveBeenCalledWith({ msg: 'identity.users.roleLoadFailed' })
  })

  it('shows the password field only when creating a user', () => {
    const { users } = setup()

    users.openCreate()
    expect(users.formVisible.value).toBe(true)
    expect(users.formFields.value.find(({ prop }) => prop === 'password')?.visible).toBe(true)
    expect(users.formTitle.value).toBe('identity.users.createTitle')

    users.openEdit(createUser('1', 'admin'))
    expect(users.formVisible.value).toBe(true)
    expect(users.editingItem.value?.id).toBe('1')
    expect(users.formFields.value.find(({ prop }) => prop === 'password')?.visible).toBe(false)
    expect(users.formTitle.value).toBe('identity.users.editTitle')
  })

  it('creates a user through the form API and refreshes the list', async () => {
    const { users, getList, createUserService, toast } = setup()
    getList
      .mockResolvedValueOnce({ totalCount: 0, items: [] })
      .mockResolvedValueOnce({ totalCount: 1, items: [createUser('1', 'new-user')] })
    createUserService.mockResolvedValueOnce(undefined)

    await users.refresh()
    users.openCreate()
    users.form.userName = 'new-user'
    users.form.password = 'Passw0rd!'
    await users.submitForm()

    expect(createUserService).toHaveBeenCalledTimes(1)
    expect(toast.success).toHaveBeenCalledWith({ msg: 'components.createSuccess' })
    expect(users.formVisible.value).toBe(false)
    expect(getList).toHaveBeenCalledTimes(2)
    expect(users.items.value.map(({ userName }) => userName)).toEqual(['new-user'])
  })

  it('deletes a confirmed user and refreshes the list', async () => {
    const { users, getList, deleteUser, toast, dialog } = setup()
    const user = createUser('1', 'admin')
    getList
      .mockResolvedValueOnce({ totalCount: 1, items: [user] })
      .mockResolvedValueOnce({ totalCount: 0, items: [] })
    dialog.confirm.mockResolvedValueOnce({ action: 'confirm' })

    await users.refresh()
    users.openActions(user)
    await users.handleAction({ key: 'delete', name: 'delete' })

    expect(dialog.confirm).toHaveBeenCalledTimes(1)
    expect(deleteUser).toHaveBeenCalledWith('1')
    expect(toast.success).toHaveBeenCalledWith({ msg: 'components.deleteSuccess' })
    expect(getList).toHaveBeenCalledTimes(2)
    expect(users.items.value).toEqual([])
  })
})
