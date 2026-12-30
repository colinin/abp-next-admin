import type {
  AbpCrudActionContext,
  AbpCrudItemAction,
  UseAbpCrudComponentOptions,
} from '@abp/components'
import { ABP_CONFIG_STATE, ABP_PERMISSION, container } from '@abp/core'
import { useI18n } from '@abp/i18n'
import { useValidation } from '@abp/validation'
import type { ComputedRef } from 'vue'
import type { AbpIdentityUserDto } from '../../models'
import { IdentityUserPermissions } from '../../permissions'
import { ABP_IDENTITY_USER } from '../../tokens'
import UserCard from './components/UserCard.vue'
import { isUserLocked } from './user-display'
import {
  createIdentityUserForm,
  toIdentityUserCreateInput,
  toIdentityUserUpdateInput,
  type AbpIdentityUserFormModel,
} from './user-form'

const USER_PAGE_SIZE = 5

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

export type IdentityUserSortField = 'userName' | 'name' | 'creationTime'

export interface UseUsersReturn {
  /** 新增用户权限。 */
  readonly canCreate: ComputedRef<boolean>
  /** 传给 useAbpCrudComponent 的 options。 */
  readonly options: UseAbpCrudComponentOptions<
    AbpIdentityUserDto,
    AbpIdentityUserFormModel,
    IdentityUserSortField
  >
}

/**
 * 准备用户管理页的 CRUD 配置。
 * 页面只需要把返回的 options 交给 useAbpCrudComponent。
 */
export function useUsers(): UseUsersReturn {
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
  const validation = useValidation()

  /** 根据权限和当前用户生成可见的用户操作。 */
  function createUserActions(user: AbpIdentityUserDto): IdentityUserAction[] {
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
  }

  async function toggleUserActive(
    user: AbpIdentityUserDto,
    context: AbpCrudActionContext<AbpIdentityUserDto>,
  ): Promise<void> {
    const enable = !user.isActive
    const nextForm = createIdentityUserForm(user)
    nextForm.isActive = enable
    await context.confirmAndRun(
      {
        title: t(enable ? 'identity.users.confirmEnableTitle' : 'identity.users.confirmDisableTitle'),
        message: t(
          enable ? 'identity.users.confirmEnableMessage' : 'identity.users.confirmDisableMessage',
          user.userName,
        ),
      },
      () => userService.update(user.id, toIdentityUserUpdateInput(nextForm, user)),
      { successMessage: t('components.crud.updateSuccess') },
    )
  }

  async function lockUser(
    user: AbpIdentityUserDto,
    context: AbpCrudActionContext<AbpIdentityUserDto>,
  ): Promise<void> {
    let result
    try {
      result = await context.dialog.prompt({
        title: t('identity.users.lockTitle'),
        msg: t('identity.users.lockMessage', user.userName),
        inputProps: {
          type: 'digit',
          modelValue: '15',
          placeholder: t('identity.users.lockMinutesPlaceholder'),
        },
        confirmButtonText: t('components.crud.confirm'),
        cancelButtonText: t('components.crud.cancel'),
      })
    } catch {
      return
    }
    if (result.action !== 'confirm') {
      return
    }
    const minutes = Number(result.value)
    if (!Number.isInteger(minutes) || minutes <= 0) {
      context.toast.warning({ msg: t('identity.users.lockInvalid') })
      return
    }
    await context.run(() => userService.lock(user.id, minutes * 60), {
      successMessage: t('identity.users.lockSuccess'),
    })
  }

  async function unlockUser(
    user: AbpIdentityUserDto,
    context: AbpCrudActionContext<AbpIdentityUserDto>,
  ): Promise<void> {
    await context.confirmAndRun(
      {
        title: t('identity.users.unlockTitle'),
        message: t('identity.users.unlockMessage', user.userName),
      },
      () => userService.unlock(user.id),
      { successMessage: t('identity.users.unlockSuccess') },
    )
  }

  async function resetUserPassword(
    user: AbpIdentityUserDto,
    context: AbpCrudActionContext<AbpIdentityUserDto>,
  ): Promise<void> {
    let result
    try {
      result = await context.dialog.prompt({
        title: t('identity.users.resetPasswordTitle'),
        msg: t('identity.users.resetPasswordMessage', user.userName),
        inputProps: {
          type: 'text',
          showPassword: true,
          modelValue: '',
          placeholder: t('identity.users.newPasswordPlaceholder'),
        },
        confirmButtonText: t('components.crud.confirm'),
        cancelButtonText: t('components.crud.cancel'),
      })
    } catch {
      return
    }
    if (result.action !== 'confirm') {
      return
    }
    const password = String(result.value ?? '')
    const validationError = await validation.validateValue(
      password,
      validation.fieldRequired({ name: t('identity.users.form.password') }),
    )
    if (validationError) {
      context.toast.warning({ msg: validationError })
      return
    }
    await context.run(() => userService.changePassword(user.id, { password }), {
      successMessage: t('identity.users.resetPasswordSuccess'),
    })
  }

  async function deleteUser(
    user: AbpIdentityUserDto,
    context: AbpCrudActionContext<AbpIdentityUserDto>,
  ): Promise<void> {
    await context.confirmAndRun(
      {
        title: t('identity.users.deleteTitle'),
        message: t('identity.users.deleteMessage', user.userName),
      },
      () => userService.delete(user.id),
      { successMessage: t('components.crud.deleteSuccess') },
    )
  }

  async function handleUserAction(
    action: AbpCrudItemAction,
    user: AbpIdentityUserDto,
    context: AbpCrudActionContext<AbpIdentityUserDto>,
  ): Promise<void> {
    switch (action.key) {
      case 'edit':
        context.openEdit(user)
        break
      case 'toggle-active':
        await toggleUserActive(user, context)
        break
      case 'lock':
        await lockUser(user, context)
        break
      case 'unlock':
        await unlockUser(user, context)
        break
      case 'reset-password':
        await resetUserPassword(user, context)
        break
      case 'delete':
        await deleteUser(user, context)
        break
    }
  }

  const options: UseAbpCrudComponentOptions<
    AbpIdentityUserDto,
    AbpIdentityUserFormModel,
    IdentityUserSortField
  > = {
    fetchPage: (query) =>
      userService.getList({
        filter: query.filter,
        ...(query.sorting ? { sorting: query.sorting } : {}),
        skipCount: query.skipCount,
        maxResultCount: query.maxResultCount,
      }),
    pageSize: USER_PAGE_SIZE,
    sortFields: ['userName', 'name', 'creationTime'],
    defaultSortField: 'userName',
    sortOptions: () => [
      { label: t('identity.users.sort.userName'), value: 'userName' },
      { label: t('identity.users.sort.name'), value: 'name' },
      { label: t('identity.users.sort.creationTime'), value: 'creationTime' },
    ],
    searchPlaceholder: t('identity.users.searchPlaceholder'),
    itemComponent: UserCard,
    itemTitle: (user) => user.userName,
    itemActions: (user) => createUserActions(user),
    onItemAction: (action, user, context) => handleUserAction(action, user, context),
    form: {
      createForm: createIdentityUserForm,
      create: (model) => userService.create(toIdentityUserCreateInput(model)),
      update: (user, model) => userService.update(user.id, toIdentityUserUpdateInput(model, user)),
      title: (user) =>
        user ? t('identity.users.editTitle') : t('identity.users.createTitle'),
      fields: (user) => [
        {
          prop: 'userName',
          title: t('identity.users.form.userName'),
          compact: true,
          alignRight: true,
          clearable: true,
        },
        {
          prop: 'email',
          title: t('identity.users.form.email'),
          compact: true,
          alignRight: true,
          clearable: true,
        },
        {
          prop: 'phoneNumber',
          title: t('identity.users.form.phoneNumber'),
          compact: true,
          alignRight: true,
          clearable: true,
        },
        {
          prop: 'surname',
          title: t('identity.users.form.surname'),
          compact: true,
          alignRight: true,
          clearable: true,
        },
        {
          prop: 'name',
          title: t('identity.users.form.name'),
          compact: true,
          alignRight: true,
          clearable: true,
        },
        {
          prop: 'password',
          title: t('identity.users.form.password'),
          type: 'password',
          compact: true,
          alignRight: true,
          clearable: true,
          placeholder: t('identity.users.passwordPlaceholder'),
          visible: !user,
        },
        {
          prop: 'isActive',
          title: t('identity.users.form.isActive'),
          type: 'switch',
        },
        {
          prop: 'lockoutEnabled',
          title: t('identity.users.form.lockoutEnabled'),
          type: 'switch',
        },
      ],
      schema: (user) =>
        validation.createFormSchema<AbpIdentityUserFormModel>({
          userName: validation.fieldRequired({ name: t('identity.users.form.userName') }),
          email: [
            ...validation.fieldRequired({ name: t('identity.users.form.email') }),
            ...validation.fieldDoNotValidEmailAddress({ name: t('identity.users.form.email') }),
          ],
          password: user
            ? []
            : validation.fieldRequired({ name: t('identity.users.form.password') }),
        }),
    },
  }

  return { canCreate, options }
}
