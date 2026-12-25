/* oxlint-disable typescript/no-unsafe-type-assertion -- Narrow injection-token test doubles are intentional in this spec. */
import type { AbpConfigStateService } from '@abp/core'
import { ref } from 'vue'
import { describe, expect, it } from 'vitest'
import { AbpAuthWrapperService } from './auth-wrapper.service'

describe('AbpAuthWrapperService', () => {
  it('derives enableLocalLogin and multi-tenancy flags from config state', () => {
    const multiTenancyEnabled = ref<boolean | undefined>(true)
    const setting = ref<string | undefined>()
    const configState = {
      getDeep: () => multiTenancyEnabled.value,
      getSetting: () => setting.value,
    } as unknown as AbpConfigStateService
    const service = new AbpAuthWrapperService(configState)

    expect(service.isMultiTenancyEnabled$.value).toBe(true)
    multiTenancyEnabled.value = undefined
    expect(service.isMultiTenancyEnabled$.value).toBe(false)
    expect(service.enableLocalLogin$.value).toBe(true)
    setting.value = 'False'
    expect(service.enableLocalLogin$.value).toBe(false)
  })
})
