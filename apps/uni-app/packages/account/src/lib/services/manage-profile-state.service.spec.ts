import { describe, expect, it } from 'vitest'
import {
  AbpManageProfileStateService,
  type AbpManageProfileDto,
} from './manage-profile-state.service'

describe('AbpManageProfileStateService', () => {
  it('keeps profile and avatar reactive through getProfile$()', () => {
    const state = new AbpManageProfileStateService()
    const profile$ = state.getProfile$()
    const profile: AbpManageProfileDto = {
      userName: 'alice',
      isExternal: false,
      hasPassword: true,
      avatar: 'https://cdn.example.com/avatar.png',
    }

    expect(state.getProfile()).toBeUndefined()
    state.setProfile(profile)
    expect(state.getProfile()).toEqual(profile)
    expect(profile$.value).toEqual(profile)
    expect(profile$.value?.avatar).toBe('https://cdn.example.com/avatar.png')
    state.clear()
    expect(state.getProfile()).toBeUndefined()
    expect(profile$.value).toBeUndefined()
  })
})
