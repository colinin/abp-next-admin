import { inject, injectable } from 'tsyringe'
import { watch, type ComputedRef } from 'vue'
import type { AbpCurrentTenant, AbpSessionState } from '../models/configuration.models'
import type { AbpStorage } from '../models/storage.models'
import { ABP_STORAGE } from '../tokens/storage.token'
import { isPlainObject } from '../utils/common-utils'
import { ReactiveStore } from '../utils/reactive-store'

const SESSION_STORAGE_KEY = 'abp.session'

function isStoredSession(value: unknown): value is AbpSessionState {
  if (!isPlainObject(value) || typeof value.language !== 'string') {
    return false
  }
  return value.tenant === null || isPlainObject(value.tenant)
}

function sameTenant(left: AbpCurrentTenant | null, right: AbpCurrentTenant | null): boolean {
  if (left === right) {
    return true
  }
  if (!left || !right) {
    return false
  }
  return left.id === right.id && left.name === right.name && left.isAvailable === right.isAvailable
}

/**
 * 当前会话的语言与租户状态。
 * 对应 ABP 的 SessionStateService；持久化不再依赖 Web localStorage，而是使用 ABP_STORAGE。
 */
@injectable()
export class AbpSessionStateService {
  private readonly store = new ReactiveStore<AbpSessionState>({
    language: '',
    tenant: null,
  })

  public constructor(@inject(ABP_STORAGE) private readonly storage: AbpStorage) {
    const saved = storage.read<unknown>(SESSION_STORAGE_KEY)
    if (isStoredSession(saved)) {
      this.store.set({
        language: saved.language,
        tenant: saved.tenant,
      })
    }
  }

  public getLanguage(): string {
    return this.store.state.language
  }

  public getLanguage$(): ComputedRef<string> {
    return this.store.select((state) => state.language)
  }

  public getTenant(): AbpCurrentTenant | null {
    return this.store.state.tenant
  }

  public getTenant$(): ComputedRef<AbpCurrentTenant | null> {
    return this.store.select((state) => state.tenant)
  }

  public setLanguage(language: string): void {
    if (language === this.store.state.language) {
      return
    }
    this.store.patch({ language })
    this.persist()
  }

  public setTenant(tenant: AbpCurrentTenant | null): void {
    if (sameTenant(tenant, this.store.state.tenant)) {
      return
    }
    this.store.patch({ tenant })
    this.persist()
  }

  public onLanguageChange(listener: (next: string, previous: string) => void): () => void {
    return watch(this.getLanguage$(), (next, previous) => listener(next, previous), {
      flush: 'sync',
    })
  }

  public onTenantChange(
    listener: (next: AbpCurrentTenant | null, previous: AbpCurrentTenant | null) => void,
  ): () => void {
    return watch(this.getTenant$(), (next, previous) => listener(next, previous), { flush: 'sync' })
  }

  public clear(): void {
    this.store.set({ language: '', tenant: null })
    this.storage.remove(SESSION_STORAGE_KEY)
  }

  private persist(): void {
    this.storage.write(SESSION_STORAGE_KEY, { ...this.store.state })
  }
}
