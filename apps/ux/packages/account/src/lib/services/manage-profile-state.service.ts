import { ReactiveStore } from '@abp/core'
import { injectable } from 'tsyringe'
import type { ComputedRef } from 'vue'
import type { AbpProfileDto } from '../models'

export interface AbpManageProfileState {
  profile?: AbpProfileDto
}

/**
 * 当前用户资料的可复用状态，移植自 Angular ManageProfileStateService。
 * 组件通过 getProfile$() 读取 Vue ComputedRef，不再依赖 RxJS Observable。
 */
@injectable()
export class AbpManageProfileStateService {
  private readonly store = new ReactiveStore<AbpManageProfileState>({})

  public getProfile(): AbpProfileDto | undefined {
    return this.store.state.profile
  }

  public getProfile$(): ComputedRef<AbpProfileDto | undefined> {
    return this.store.select((state) => state.profile)
  }

  public setProfile(profile: AbpProfileDto): void {
    this.store.patch({ profile })
  }

  public clear(): void {
    this.store.set({})
  }

  public onChange(
    listener: (next: AbpManageProfileState, previous: AbpManageProfileState) => void,
  ): () => void {
    return this.store.onChange(listener)
  }
}
