import { computed, reactive, ref } from 'vue'
import type { ComputedRef, Ref } from 'vue'
import { ABP_PERMISSION, ABP_CONFIG_STATE, container } from '@abp/core'
import { useI18n } from '@abp/i18n'
import type { AbpIdentityUserDto } from '../../models'
import { IdentityUserPermissions } from '../../permissions'
import { ABP_IDENTITY_USER } from '../../tokens'
import { isUserLocked } from './user-display'
import {
  createIdentityUserForm,
  toIdentityUserCreateInput,
  toIdentityUserUpdateInput,
  validateIdentityUserForm,
  type AbpIdentityUserFormModel,
} from './user-form'

const PAGE_SIZE = 20

export type IdentityUserActionKey =
  | 'edit'
  | 'toggle-active'
  | 'lock'
  | 'unlock'
  | 'reset-password'
  | 'delete'

export interface IdentityUserAction {
  key: IdentityUserActionKey
  name: string
  color?: string
}

export interface UsersToast {
  success(options: { msg: string }): void
  error(options: { msg: string }): void
  warning(options: { msg: string }): void
  info(options: { msg: string }): void
}

export interface UsersDialogResult {
  action: 'confirm' | 'cancel' | 'modal' | 'close'
  value?: string | number
}

export interface UsersDialogOptions {
  title?: string
  msg?: string
  inputProps?: {
    type?: 'text' | 'digit'
    modelValue?: string | number
    placeholder?: string
    showPassword?: boolean
  }
  confirmButtonText?: string
  cancelButtonText?: string
}

export interface UsersDialog {
  confirm(options: UsersDialogOptions): Promise<UsersDialogResult>
  prompt(options: UsersDialogOptions): Promise<UsersDialogResult>
}

export interface UseUsersUi {
  toast: UsersToast
  dialog: UsersDialog
}

export interface UseUsersReturn {
  readonly canCreate: ComputedRef<boolean>
  readonly canUpdate: ComputedRef<boolean>
  readonly canDelete: ComputedRef<boolean>
  readonly canResetPassword: ComputedRef<boolean>
  readonly canGoBack: Ref<boolean>
  readonly users: Ref<AbpIdentityUserDto[]>
  readonly totalCount: Ref<number>
  readonly searchInput: Ref<string>
  readonly queryFilter: Ref<string>
  readonly loading: Ref<boolean>
  readonly loadingMore: Ref<boolean>
  readonly loadFailed: Ref<boolean>
  readonly loadMoreFailed: Ref<boolean>
  readonly actionsVisible: Ref<boolean>
  readonly formVisible: Ref<boolean>
  readonly saving: Ref<boolean>
  readonly operating: Ref<boolean>
  readonly activeUser: Ref<AbpIdentityUserDto | undefined>
  readonly editingUser: Ref<AbpIdentityUserDto | undefined>
  readonly form: AbpIdentityUserFormModel
  readonly hasMore: ComputedRef<boolean>
  readonly emptyText: ComputedRef<string>
  readonly activeUserTitle: ComputedRef<string>
  readonly activeUserActions: ComputedRef<IdentityUserAction[]>
  refreshUsers(showRefreshError?: boolean): Promise<void>
  handleSearch(): Promise<void>
  retryLoad(): Promise<void>
  handleLoadMore(): Promise<void>
  goBack(): void
  openUserActions(user: AbpIdentityUserDto): void
  handleActionSelect(event: { item: IdentityUserAction }): Promise<void>
  openCreateUser(): void
  openEditUser(user: AbpIdentityUserDto): void
  closeUserForm(): void
  submitUserForm(): Promise<void>
}

export function useUsers({ toast, dialog }: UseUsersUi): UseUsersReturn {
  const userService = container.resolve(ABP_IDENTITY_USER)
  const configuState = container.resolve(ABP_CONFIG_STATE)
  const permissionService = container.resolve(ABP_PERMISSION)
  const canCreate = permissionService.getGrantedPolicy$(IdentityUserPermissions.Create)
  const canUpdate = permissionService.getGrantedPolicy$(IdentityUserPermissions.Update)
  const canDelete = permissionService.getGrantedPolicy$(IdentityUserPermissions.Delete)
  const canResetPassword = permissionService.getGrantedPolicy$(
    IdentityUserPermissions.ResetPassword,
  )
  const currentUser = configuState.getOne$('currentUser')

  const { t } = useI18n()
  const canGoBack = ref(getCurrentPages().length > 1)

  const users = ref<AbpIdentityUserDto[]>([])
  const totalCount = ref(0)
  const searchInput = ref('')
  const queryFilter = ref('')
  const loading = ref(true)
  const loadingMore = ref(false)
  const loadFailed = ref(false)
  const loadMoreFailed = ref(false)
  const actionsVisible = ref(false)
  const formVisible = ref(false)
  const saving = ref(false)
  const operating = ref(false)
  const activeUser = ref<AbpIdentityUserDto>()
  const editingUser = ref<AbpIdentityUserDto>()
  const form = reactive<AbpIdentityUserFormModel>(createIdentityUserForm())
  let listSequence = 0

  const hasMore = computed(() => users.value.length < totalCount.value)
  const emptyText = computed(() =>
    queryFilter.value ? t('identity.users.emptyFiltered') : t('identity.users.empty'),
  )
  const activeUserTitle = computed(() => activeUser.value?.userName ?? '')
  const activeUserActions = computed<IdentityUserAction[]>(() => {
    const user = activeUser.value
    if (!user) {
      return []
    }
    const isCurrentUser = currentUser.value?.id === user.id
    const actions: IdentityUserAction[] = []
    if (!isCurrentUser && canUpdate.value) {
      actions.push({ key: 'edit', name: t('identity.users.actions.edit') })
      actions.push({
        key: 'toggle-active',
        name: user.isActive
          ? t('identity.users.actions.disable')
          : t('identity.users.actions.enable'),
      })
      if (isUserLocked(user)) {
        actions.push({ key: 'unlock', name: t('identity.users.actions.unlock') })
      } else {
        actions.push({
          key: 'lock',
          name: t('identity.users.actions.lock'),
          color: 'var(--wot-orange-6)',
        })
      }
    }
    if (canResetPassword.value) {
      actions.push({
        key: 'reset-password',
        name: t('identity.users.actions.resetPassword'),
      })
    }
    if (!isCurrentUser && canDelete.value) {
      actions.push({
        key: 'delete',
        name: t('identity.users.actions.delete'),
        color: 'var(--wot-red-6)',
      })
    }
    return actions
  })

  function buildListInput(skipCount: number) {
    return {
      filter: queryFilter.value || undefined,
      sorting: 'userName',
      skipCount,
      maxResultCount: PAGE_SIZE,
    }
  }

  async function refreshUsers(showRefreshError = true): Promise<void> {
    const sequence = ++listSequence
    loading.value = true
    loadingMore.value = false
    loadMoreFailed.value = false
    loadFailed.value = false
    try {
      const result = await userService.getList(buildListInput(0))
      if (sequence !== listSequence) {
        return
      }
      users.value = result.items ?? []
      totalCount.value = result.totalCount ?? users.value.length
    } catch {
      if (sequence !== listSequence) {
        return
      }
      if (users.value.length === 0) {
        loadFailed.value = true
        totalCount.value = 0
      } else if (showRefreshError) {
        toast.error({ msg: t('identity.users.loadFailed') })
      }
    } finally {
      if (sequence === listSequence) {
        loading.value = false
      }
    }
  }

  async function loadMoreUsers(): Promise<void> {
    if (loading.value || loadingMore.value || !hasMore.value) {
      return
    }
    const sequence = listSequence
    loadingMore.value = true
    loadMoreFailed.value = false
    try {
      const result = await userService.getList(buildListInput(users.value.length))
      if (sequence !== listSequence) {
        return
      }
      const received = result.items ?? []
      const knownIds = new Set(users.value.map((user) => user.id))
      users.value = [...users.value, ...received.filter((user) => !knownIds.has(user.id))]
      totalCount.value =
        received.length === 0 ? users.value.length : (result.totalCount ?? users.value.length)
    } catch {
      if (sequence === listSequence) {
        loadMoreFailed.value = true
        toast.error({ msg: t('identity.users.loadMoreFailed') })
      }
    } finally {
      if (sequence === listSequence) {
        loadingMore.value = false
      }
    }
  }

  async function handleSearch(): Promise<void> {
    queryFilter.value = searchInput.value.trim()
    actionsVisible.value = false
    users.value = []
    totalCount.value = 0
    loadMoreFailed.value = false
    await refreshUsers()
  }

  function retryLoad(): Promise<void> {
    return refreshUsers()
  }

  function handleLoadMore(): Promise<void> {
    return loadMoreUsers()
  }

  function goBack(): void {
    if (canGoBack.value) {
      void uni.navigateBack()
    }
  }

  function openUserActions(user: AbpIdentityUserDto): void {
    if (operating.value) {
      return
    }
    activeUser.value = user
    if (activeUserActions.value.length === 0) {
      toast.info({ msg: t('identity.users.noActions') })
      return
    }
    actionsVisible.value = true
  }

  async function handleActionSelect(event: { item: IdentityUserAction }): Promise<void> {
    actionsVisible.value = false
    const user = activeUser.value
    if (!user || operating.value) {
      return
    }
    switch (event.item.key) {
      case 'edit':
        openEditUser(user)
        break
      case 'toggle-active':
        await toggleUserActive(user)
        break
      case 'lock':
        await lockUser(user)
        break
      case 'unlock':
        await unlockUser(user)
        break
      case 'reset-password':
        await resetUserPassword(user)
        break
      case 'delete':
        await deleteUser(user)
        break
    }
  }

  async function confirmUserAction(title: string, message: string): Promise<boolean> {
    try {
      const result = await dialog.confirm({
        title,
        msg: message,
        confirmButtonText: t('common.confirm'),
        cancelButtonText: t('common.cancel'),
      })
      return result.action === 'confirm'
    } catch {
      return false
    }
  }

  async function performUserOperation(
    action: () => Promise<unknown>,
    successKey: string,
  ): Promise<void> {
    if (operating.value) {
      return
    }
    operating.value = true
    try {
      await action()
      toast.success({ msg: t(successKey) })
      await refreshUsers(false)
    } catch {
      toast.error({ msg: t('identity.users.operationFailed') })
    } finally {
      operating.value = false
    }
  }

  async function toggleUserActive(user: AbpIdentityUserDto): Promise<void> {
    const enable = !user.isActive
    const confirmed = await confirmUserAction(
      t(enable ? 'identity.users.confirmEnableTitle' : 'identity.users.confirmDisableTitle'),
      t(
        enable ? 'identity.users.confirmEnableMessage' : 'identity.users.confirmDisableMessage',
        user.userName,
      ),
    )
    if (!confirmed) {
      return
    }
    const nextForm = createIdentityUserForm(user)
    nextForm.isActive = enable
    await performUserOperation(
      () => userService.update(user.id, toIdentityUserUpdateInput(nextForm, user)),
      'identity.users.updateSuccess',
    )
  }

  async function lockUser(user: AbpIdentityUserDto): Promise<void> {
    let result
    try {
      result = await dialog.prompt({
        title: t('identity.users.lockTitle'),
        msg: t('identity.users.lockMessage', user.userName),
        inputProps: {
          type: 'digit',
          modelValue: '15',
          placeholder: t('identity.users.lockMinutesPlaceholder'),
        },
        confirmButtonText: t('common.confirm'),
        cancelButtonText: t('common.cancel'),
      })
    } catch {
      return
    }
    if (result.action !== 'confirm') {
      return
    }
    const minutes = Number(result.value)
    if (!Number.isInteger(minutes) || minutes <= 0) {
      toast.warning({ msg: t('identity.users.lockInvalid') })
      return
    }
    await performUserOperation(
      () => userService.lock(user.id, minutes * 60),
      'identity.users.lockSuccess',
    )
  }

  async function unlockUser(user: AbpIdentityUserDto): Promise<void> {
    const confirmed = await confirmUserAction(
      t('identity.users.unlockTitle'),
      t('identity.users.unlockMessage', user.userName),
    )
    if (!confirmed) {
      return
    }
    await performUserOperation(() => userService.unlock(user.id), 'identity.users.unlockSuccess')
  }

  async function resetUserPassword(user: AbpIdentityUserDto): Promise<void> {
    let result
    try {
      result = await dialog.prompt({
        title: t('identity.users.resetPasswordTitle'),
        msg: t('identity.users.resetPasswordMessage', user.userName),
        inputProps: {
          type: 'text',
          showPassword: true,
          modelValue: '',
          placeholder: t('identity.users.newPasswordPlaceholder'),
        },
        confirmButtonText: t('common.confirm'),
        cancelButtonText: t('common.cancel'),
      })
    } catch {
      return
    }
    if (result.action !== 'confirm') {
      return
    }
    const password = String(result.value ?? '')
    if (!password) {
      toast.warning({ msg: t('identity.users.validation.passwordRequired') })
      return
    }
    await performUserOperation(
      () => userService.changePassword(user.id, { password }),
      'identity.users.resetPasswordSuccess',
    )
  }

  async function deleteUser(user: AbpIdentityUserDto): Promise<void> {
    const confirmed = await confirmUserAction(
      t('identity.users.deleteTitle'),
      t('identity.users.deleteMessage', user.userName),
    )
    if (!confirmed) {
      return
    }
    await performUserOperation(() => userService.delete(user.id), 'identity.users.deleteSuccess')
  }

  function openCreateUser(): void {
    if (saving.value || operating.value) {
      return
    }
    editingUser.value = undefined
    Object.assign(form, createIdentityUserForm())
    formVisible.value = true
  }

  function openEditUser(user: AbpIdentityUserDto): void {
    if (saving.value || operating.value) {
      return
    }
    editingUser.value = user
    Object.assign(form, createIdentityUserForm(user))
    formVisible.value = true
  }

  function closeUserForm(): void {
    if (!saving.value) {
      formVisible.value = false
    }
  }

  async function submitUserForm(): Promise<void> {
    if (saving.value) {
      return
    }
    const editing = editingUser.value
    const validationError = validateIdentityUserForm(form, Boolean(editing))
    if (validationError) {
      toast.warning({ msg: t(validationError) })
      return
    }
    saving.value = true
    try {
      if (editing) {
        await userService.update(editing.id, toIdentityUserUpdateInput(form, editing))
        toast.success({ msg: t('identity.users.updateSuccess') })
      } else {
        await userService.create(toIdentityUserCreateInput(form))
        toast.success({ msg: t('identity.users.createSuccess') })
      }
      formVisible.value = false
      await refreshUsers(false)
    } catch {
      toast.error({ msg: t('identity.users.saveFailed') })
    } finally {
      saving.value = false
    }
  }

  return {
    canCreate,
    canUpdate,
    canDelete,
    canResetPassword,
    canGoBack,
    users,
    totalCount,
    searchInput,
    queryFilter,
    loading,
    loadingMore,
    loadFailed,
    loadMoreFailed,
    actionsVisible,
    formVisible,
    saving,
    operating,
    activeUser,
    editingUser,
    form,
    hasMore,
    emptyText,
    activeUserTitle,
    activeUserActions,
    refreshUsers,
    handleSearch,
    retryLoad,
    handleLoadMore,
    goBack,
    openUserActions,
    handleActionSelect,
    openCreateUser,
    openEditUser,
    closeUserForm,
    submitUserForm,
  }
}
