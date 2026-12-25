import { ABP_CONFIG_STATE, ABP_MULTI_TENANCY, ABP_SESSION_STATE } from '@abp/core'
import type {
  AbpConfigStateService,
  AbpCurrentTenant,
  AbpFindTenantResult,
  AbpMultiTenancyService,
  AbpSessionStateService,
} from '@abp/core'
import { inject, injectable } from 'tsyringe'
import type { ComputedRef } from 'vue'

/**
 * TenantBoxService 的 DOM-free 逻辑：按名称切换当前租户，空名称清除租户并刷新配置。
 * Angular 的 isModalVisible / modalBusy / Toaster 等 UI 状态不迁移。
 */
@injectable()
export class AbpTenantBoxService {
  public readonly currentTenant$: ComputedRef<AbpCurrentTenant | null>

  public constructor(
    @inject(ABP_SESSION_STATE) private readonly sessionState: AbpSessionStateService,
    @inject(ABP_CONFIG_STATE) private readonly configState: AbpConfigStateService,
    @inject(ABP_MULTI_TENANCY) private readonly multiTenancy: AbpMultiTenancyService,
  ) {
    this.currentTenant$ = sessionState.getTenant$()
  }

  /**
   * @returns 查询结果；空名称清除租户时返回 null。
   * 查找失败仍返回 { success: false }，由调用方决定如何提示错误。
   */
  public async switchTenant(tenantName?: string): Promise<AbpFindTenantResult | null> {
    const name = tenantName?.trim()
    if (!name) {
      this.sessionState.setTenant(null)
      await this.configState.refreshAppState()
      return null
    }
    return await this.multiTenancy.setTenantByName(name)
  }
}
