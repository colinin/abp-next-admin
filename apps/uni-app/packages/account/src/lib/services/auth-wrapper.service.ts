import { ABP_CONFIG_STATE } from '@abp/core'
import type { AbpConfigStateService } from '@abp/core'
import { inject, injectable } from 'tsyringe'
import { computed } from 'vue'
import type { ComputedRef } from 'vue'

/**
 * AuthWrapperService 的 DOM-free 部分。
 * isTenantBoxVisible / route 查询依赖 Angular ActivatedRoute，已移除；
 * 租户输入框的显示与否由宿主页面按自己的路由数据决定。
 */
@injectable()
export class AbpAuthWrapperService {
  public readonly isMultiTenancyEnabled$: ComputedRef<boolean>
  public readonly enableLocalLogin$: ComputedRef<boolean>

  public constructor(
    @inject(ABP_CONFIG_STATE) private readonly configState: AbpConfigStateService,
  ) {
    this.isMultiTenancyEnabled$ = computed(
      () => this.configState.getDeep<boolean>('multiTenancy.isEnabled') === true,
    )
    this.enableLocalLogin$ = computed(
      () => this.configState.getSetting('Abp.Account.EnableLocalLogin')?.toLowerCase() !== 'false',
    )
  }
}
