import { describe, expect, it } from 'vitest'
import { IdentityUserSettings } from './settings'

describe('identity setting constants', () => {
  it('matches the ABP and LINGYUN setting names', () => {
    expect(IdentityUserSettings).toEqual({
      IsUserNameUpdateEnabled: 'Abp.Identity.User.IsUserNameUpdateEnabled',
      IsEmailUpdateEnabled: 'Abp.Identity.User.IsEmailUpdateEnabled',
    })
  })
})
