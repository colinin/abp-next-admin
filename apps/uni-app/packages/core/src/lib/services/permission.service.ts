import { inject, injectable } from 'tsyringe'
import { computed, type ComputedRef } from 'vue'
import type { AbpHasPolicy } from '../models/permission.models'
import { ABP_CONFIG_STATE } from '../tokens/config-state.token'
import type { AbpConfigStateService } from './config-state.service'

/**
 * 基于应用配置 grantedPolicies 的权限判断。
 * 支持单个策略、`A && B`、`A || B`（可嵌套），空策略始终视为放行。
 */
@injectable()
export class AbpPermissionService {
  public constructor(
    @inject(ABP_CONFIG_STATE) private readonly configState: AbpConfigStateService,
  ) {}

  public getGrantedPolicy(key: string | undefined): boolean {
    return this.evaluate(key, this.getPolicies())
  }

  public getGrantedPolicy$(key: string | undefined): ComputedRef<boolean> {
    const policies$ = this.configState.getDeep$<Record<string, boolean>>('auth.grantedPolicies')
    return computed(() => this.evaluate(key, policies$.value ?? {}))
  }

  public filterItemsByPolicy<T extends AbpHasPolicy>(items: readonly T[]): T[] {
    const policies = this.getPolicies()
    return items.filter(
      (item) => !item.requiredPolicy || this.evaluate(item.requiredPolicy, policies),
    )
  }

  public filterItemsByPolicy$<T extends AbpHasPolicy>(items: readonly T[]): ComputedRef<T[]> {
    const policies$ = this.configState.getDeep$<Record<string, boolean>>('auth.grantedPolicies')
    return computed(() => {
      const policies = policies$.value ?? {}
      return items.filter(
        (item) => !item.requiredPolicy || this.evaluate(item.requiredPolicy, policies),
      )
    })
  }

  private getPolicies(): Record<string, boolean> {
    return this.configState.getAll().auth?.grantedPolicies ?? {}
  }

  private evaluate(key: string | undefined, policies: Record<string, boolean>): boolean {
    const expression = key?.trim()
    if (!expression) {
      return true
    }
    if (expression.includes('||')) {
      return expression
        .split('||')
        .map((part) => part.trim())
        .filter(Boolean)
        .some((part) => this.evaluate(part, policies))
    }
    if (expression.includes('&&')) {
      return expression
        .split('&&')
        .map((part) => part.trim())
        .filter(Boolean)
        .every((part) => this.evaluate(part, policies))
    }
    return policies[expression] === true
  }
}
