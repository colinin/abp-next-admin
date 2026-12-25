/* oxlint-disable typescript/no-unsafe-type-assertion -- Narrow injection-token test doubles are intentional in this spec. */
import {
  type AbpConfigStateService,
  type AbpCurrentTenant,
  type AbpFindTenantResult,
  type AbpMultiTenancyService,
  type AbpSessionStateService,
} from '@abp/core'
import { computed, ref } from 'vue'
import { describe, expect, it } from 'vitest'
import { AbpTenantBoxService } from './tenant-box.service'

describe('AbpTenantBoxService', () => {
  it('switches or clears the tenant without modal or DOM state', async () => {
    const tenant = ref<AbpCurrentTenant | null>(null)
    const sessionState = {
      getTenant$: () => computed(() => tenant.value),
      setTenant: (next: AbpCurrentTenant | null) => {
        tenant.value = next
      },
    } as unknown as AbpSessionStateService
    let refreshCount = 0
    const refreshAppState = async () => {
      refreshCount += 1
      return {}
    }
    const configState = { refreshAppState } as unknown as AbpConfigStateService
    const found: AbpFindTenantResult = {
      success: true,
      tenantId: 'tenant-1',
      name: 'acme',
      normalizedName: 'ACME',
      isActive: true,
    }
    const switchedNames: string[] = []
    const setTenantByName = async (name: string) => {
      switchedNames.push(name)
      return found
    }
    const service = new AbpTenantBoxService(sessionState, configState, {
      setTenantByName,
    } as unknown as AbpMultiTenancyService)

    await expect(service.switchTenant(' acme ')).resolves.toEqual(found)
    expect(switchedNames).toEqual(['acme'])
    await service.switchTenant('   ')
    expect(tenant.value).toBeNull()
    expect(refreshCount).toBe(1)
  })
})
