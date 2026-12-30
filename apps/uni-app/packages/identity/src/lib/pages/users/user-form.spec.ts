import { describe, expect, it } from 'vitest'
import {
  createIdentityUserForm,
  toIdentityUserCreateInput,
  toIdentityUserUpdateInput,
  validateIdentityUserForm,
} from './user-form'
import type { AbpIdentityUserDto } from '../../models'

function createUser(): AbpIdentityUserDto {
  return {
    id: 'user-1',
    userName: 'admin',
    name: 'Admin',
    surname: 'User',
    email: 'admin@example.com',
    emailConfirmed: true,
    phoneNumber: '13800000000',
    phoneNumberConfirmed: false,
    isActive: true,
    lockoutEnabled: true,
    accessFailedCount: 0,
    concurrencyStamp: 'stamp-1',
    entityVersion: 2,
    extraProperties: { department: 'finance' },
  }
}

describe('identity user form', () => {
  it('creates default values and maps an existing user without a password', () => {
    expect(createIdentityUserForm()).toEqual({
      userName: '',
      name: '',
      surname: '',
      email: '',
      phoneNumber: '',
      password: '',
      isActive: true,
      lockoutEnabled: true,
    })
    expect(createIdentityUserForm(createUser())).toEqual({
      userName: 'admin',
      name: 'Admin',
      surname: 'User',
      email: 'admin@example.com',
      phoneNumber: '13800000000',
      password: '',
      isActive: true,
      lockoutEnabled: true,
    })
  })

  it('validates required profile fields and create-only password', () => {
    const form = createIdentityUserForm()
    expect(validateIdentityUserForm(form, false)).toBe('identity.users.validation.userNameRequired')

    Object.assign(form, { userName: 'admin' })
    expect(validateIdentityUserForm(form, false)).toBe('identity.users.validation.emailRequired')

    Object.assign(form, { email: 'admin' })
    expect(validateIdentityUserForm(form, false)).toBe('identity.users.validation.emailInvalid')

    Object.assign(form, { email: 'admin@example.com' })
    expect(validateIdentityUserForm(form, false)).toBe('identity.users.validation.passwordRequired')
    expect(validateIdentityUserForm(form, true)).toBeUndefined()

    Object.assign(form, { password: 'P@ssw0rd!' })
    expect(validateIdentityUserForm(form, false)).toBeUndefined()
  })

  it('maps create and update payloads without overwriting roles', () => {
    const user = createUser()
    const form = {
      ...createIdentityUserForm(user),
      userName: '  auditor  ',
      name: ' Audit ',
      surname: ' User ',
      email: ' auditor@example.com ',
      phoneNumber: '',
      isActive: false,
      lockoutEnabled: false,
      password: 'P@ssw0rd!',
    }

    expect(toIdentityUserCreateInput(form)).toEqual({
      userName: 'auditor',
      name: 'Audit',
      surname: 'User',
      email: 'auditor@example.com',
      phoneNumber: undefined,
      password: 'P@ssw0rd!',
      isActive: false,
      lockoutEnabled: false,
    })
    const update = toIdentityUserUpdateInput(form, user)
    expect(update).toEqual({
      userName: 'auditor',
      name: 'Audit',
      surname: 'User',
      email: 'auditor@example.com',
      phoneNumber: undefined,
      isActive: false,
      lockoutEnabled: false,
      concurrencyStamp: 'stamp-1',
      extraProperties: { department: 'finance' },
    })
    expect(update).not.toHaveProperty('password')
    expect(update).not.toHaveProperty('roleNames')
  })
})
