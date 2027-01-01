import type {
  AbpIdentityUserCreateDto,
  AbpIdentityUserDto,
  AbpIdentityUserUpdateDto,
} from '../../models'

export interface AbpIdentityUserFormModel {
  userName: string
  name: string
  surname: string
  email: string
  phoneNumber: string
  password: string
  isActive: boolean
  lockoutEnabled: boolean
}

export function createIdentityUserForm(user?: AbpIdentityUserDto): AbpIdentityUserFormModel {
  return {
    userName: user?.userName ?? '',
    name: user?.name ?? '',
    surname: user?.surname ?? '',
    email: user?.email ?? '',
    phoneNumber: user?.phoneNumber ?? '',
    password: '',
    isActive: user?.isActive ?? true,
    lockoutEnabled: user?.lockoutEnabled ?? true,
  }
}

export function toIdentityUserCreateInput(
  form: AbpIdentityUserFormModel,
): AbpIdentityUserCreateDto {
  return {
    userName: form.userName.trim(),
    name: form.name.trim(),
    surname: form.surname.trim(),
    email: form.email.trim(),
    phoneNumber: form.phoneNumber.trim() || undefined,
    password: form.password,
    isActive: form.isActive,
    lockoutEnabled: form.lockoutEnabled,
  }
}

/**
 * 更新密码走 change-password，角色也有独立接口。
 * 这里不发送 password 和 roleNames，避免编辑资料时误改密码或覆盖已有角色。
 */
export function toIdentityUserUpdateInput(
  form: AbpIdentityUserFormModel,
  user: AbpIdentityUserDto,
): AbpIdentityUserUpdateDto {
  return {
    userName: form.userName.trim(),
    name: form.name.trim(),
    surname: form.surname.trim(),
    email: form.email.trim(),
    phoneNumber: form.phoneNumber.trim() || undefined,
    isActive: form.isActive,
    lockoutEnabled: form.lockoutEnabled,
    concurrencyStamp: user.concurrencyStamp,
    extraProperties: user.extraProperties,
  }
}
