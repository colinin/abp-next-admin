import { injectable } from 'tsyringe'
import { shallowRef, type ComputedRef, computed } from 'vue'

/**
 * 汇总 HTTP 请求链路上抛出的错误，供页面提示 / 诊断面板订阅。
 * 是 ABP HttpErrorReporterService 的跨平台版本：不依赖 Angular HttpErrorResponse。
 */
@injectable()
export class AbpHttpErrorReporterService {
  private readonly errorsRef = shallowRef<readonly unknown[]>(Object.freeze([]))
  private readonly listeners = new Set<(error: unknown) => void>()

  public readonly errors$: ComputedRef<readonly unknown[]> = computed(() => this.errorsRef.value)

  public get errors(): readonly unknown[] {
    return this.errorsRef.value
  }

  public get lastError(): unknown {
    return this.errorsRef.value[this.errorsRef.value.length - 1]
  }

  public reportError(error: unknown): void {
    this.errorsRef.value = Object.freeze([...this.errorsRef.value, error])
    for (const listener of Array.from(this.listeners)) {
      listener(error)
    }
  }

  public onError(listener: (error: unknown) => void): () => void {
    this.listeners.add(listener)
    return () => {
      this.listeners.delete(listener)
    }
  }

  public clear(): void {
    this.errorsRef.value = Object.freeze([])
  }
}
