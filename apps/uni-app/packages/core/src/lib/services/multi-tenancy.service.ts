import { inject, injectable } from 'tsyringe'
import type { ComputedRef } from 'vue'
import { AbpTenantService } from '../clients/abp-tenant.service'
import type { AbpCurrentTenant, AbpFindTenantResult } from '../models/configuration.models'
import { ABP_CONFIG_STATE } from '../tokens/config-state.token'
import { ABP_SESSION_STATE } from '../tokens/session-state.token'
import type { AbpConfigStateService } from './config-state.service'
import type { AbpSessionStateService } from './session-state.service'

/**
 * 多租户上下文切换，移植自 ABP MultiTenancyService。
 * 找到租户后写入 SessionState，并刷新应用配置；不依赖域名 / URL 等 Web 路由能力。
 */
@injectable()
export class AbpMultiTenancyService {
  public constructor(
    @inject(ABP_SESSION_STATE) private readonly sessionState: AbpSessionStateService,
    @inject(ABP_CONFIG_STATE) private readonly configState: AbpConfigStateService,
    @inject(AbpTenantService) private readonly tenantClient: AbpTenantService,
  ) {}

  public getTenant(): AbpCurrentTenant | null {
    return this.sessionState.getTenant()
  }

  public getTenant$(): ComputedRef<AbpCurrentTenant | null> {
    return this.sessionState.getTenant$()
  }

  public async setTenantByName(tenantName: string): Promise<AbpFindTenantResult> {
    return await this.activate(await this.tenantClient.findTenantByName(tenantName))
  }

  public async setTenantById(tenantId: string): Promise<AbpFindTenantResult> {
    return await this.activate(await this.tenantClient.findTenantById(tenantId))
  }

  private async activate(result: AbpFindTenantResult): Promise<AbpFindTenantResult> {
    if (!result.success) {
      return result
    }
    this.sessionState.setTenant({
      id: result.tenantId,
      name: result.name,
      isAvailable: true,
    })
    await this.configState.refreshAppState()
    return result
  }
}
