import type { AbpIdentityUserDto } from '../../models'

export function isUserLocked(user: AbpIdentityUserDto): boolean {
  if (!user.lockoutEnd) {
    return false
  }
  const timestamp = Date.parse(user.lockoutEnd)
  return Number.isFinite(timestamp) && timestamp > Date.now()
}

export function userFullName(user: AbpIdentityUserDto): string {
  return [user.surname, user.name]
    .map((value) => value?.trim() ?? '')
    .filter(Boolean)
    .join(' ')
}

export function userInitial(user: AbpIdentityUserDto): string {
  return user.userName.trim().slice(0, 1).toUpperCase() || '?'
}
