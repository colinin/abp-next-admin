/* oxlint-disable typescript/no-unsafe-type-assertion -- Narrow injection-token test doubles are intentional in this spec. */
import { ABP_CONFIG_STATE, ABP_PERMISSION, container } from '@abp/core'
import type { AbpConfigStateService, AbpPermissionService, PagedResultDto } from '@abp/core'
import { computed } from 'vue'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { AbpIdentityUserDto, AbpIdentityUserGetListInput } from '../../models'
import type { AbpIdentityUserService } from '../../services'
import { ABP_IDENTITY_USER } from '../../tokens'
import { useUsers, type UsersDialogOptions, type UsersDialogResult } from './use-users'

vi.mock('@abp/i18n', () => ({
  useI18n: () => ({ t: (key: string) => key }),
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

function setup() {
  const getList =
    vi.fn<(input?: AbpIdentityUserGetListInput) => Promise<PagedResultDto<AbpIdentityUserDto>>>()
  const deleteUser = vi.fn<(id: string) => Promise<void>>()
  const userService = { getList, delete: deleteUser } as unknown as AbpIdentityUserService
  const permissionService = {
    getGrantedPolicy$: () => computed(() => true),
  } as unknown as AbpPermissionService
  const configState = {
    getOne$: () => computed(() => undefined),
  } as unknown as AbpConfigStateService
  container.registerInstance(ABP_IDENTITY_USER, userService)
  container.registerInstance(ABP_PERMISSION, permissionService)
  container.registerInstance(ABP_CONFIG_STATE, configState)

  const toast = {
    success: vi.fn<(options: { msg: string }) => void>(),
    error: vi.fn<(options: { msg: string }) => void>(),
    warning: vi.fn<(options: { msg: string }) => void>(),
    info: vi.fn<(options: { msg: string }) => void>(),
  }
  const dialog = {
    confirm: vi.fn<(options: UsersDialogOptions) => Promise<UsersDialogResult>>(),
    prompt: vi.fn<(options: UsersDialogOptions) => Promise<UsersDialogResult>>(),
  }
  return {
    users: useUsers({ toast, dialog }),
    getList,
    deleteUser,
    toast,
    dialog,
  }
}

describe('useUsers', () => {
  beforeEach(() => {
    container.reset()
    vi.stubGlobal('getCurrentPages', () => [])
  })

  afterEach(() => {
    container.reset()
    vi.unstubAllGlobals()
  })

  it('loads filtered users and appends unique users when loading more', async () => {
    const { users, getList } = setup()
    getList
      .mockResolvedValueOnce({
        totalCount: 3,
        items: [createUser('1', 'admin'), createUser('2', 'alice')],
      })
      .mockResolvedValueOnce({
        totalCount: 3,
        items: [createUser('2', 'alice'), createUser('3', 'bob')],
      })

    users.searchInput.value = '  a  '
    await users.handleSearch()

    expect(getList.mock.calls[0]?.[0]).toEqual({
      filter: 'a',
      sorting: 'userName',
      skipCount: 0,
      maxResultCount: 20,
    })
    expect(users.users.value.map(({ id }) => id)).toEqual(['1', '2'])
    expect(users.totalCount.value).toBe(3)
    expect(users.hasMore.value).toBe(true)

    await users.handleLoadMore()

    expect(getList.mock.calls[1]?.[0]).toEqual({
      filter: 'a',
      sorting: 'userName',
      skipCount: 2,
      maxResultCount: 20,
    })
    expect(users.users.value.map(({ id }) => id)).toEqual(['1', '2', '3'])
    expect(users.totalCount.value).toBe(3)
    expect(users.hasMore.value).toBe(false)
  })

  it('lists the granted actions for the active user', () => {
    const { users } = setup()

    users.openUserActions(createUser('1', 'admin'))

    expect(users.actionsVisible.value).toBe(true)
    expect(users.activeUserTitle.value).toBe('admin')
    expect(users.activeUserActions.value.map(({ key }) => key)).toEqual([
      'edit',
      'toggle-active',
      'lock',
      'reset-password',
      'delete',
    ])
  })

  it('deletes a confirmed user and refreshes the list', async () => {
    const { users, getList, deleteUser, toast, dialog } = setup()
    const user = createUser('1', 'admin')
    getList
      .mockResolvedValueOnce({ totalCount: 1, items: [user] })
      .mockResolvedValueOnce({ totalCount: 0, items: [] })
    dialog.confirm.mockResolvedValueOnce({ action: 'confirm' })

    await users.refreshUsers()
    users.openUserActions(user)
    await users.handleActionSelect({ item: { key: 'delete', name: 'delete' } })

    expect(dialog.confirm).toHaveBeenCalledTimes(1)
    expect(deleteUser).toHaveBeenCalledWith('1')
    expect(toast.success).toHaveBeenCalledWith({ msg: 'identity.users.deleteSuccess' })
    expect(getList).toHaveBeenCalledTimes(2)
    expect(users.users.value).toEqual([])
  })
})
