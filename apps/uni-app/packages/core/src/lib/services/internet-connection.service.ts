import { injectable } from 'tsyringe'
import { computed, shallowRef, type ComputedRef } from 'vue'

interface UniNetworkResult {
  readonly networkType: string
  readonly isConnected?: boolean
}

/**
 * 跨端网络连接状态，移植自 ABP InternetConnectionService。
 * 用 uni.getNetworkType / uni.onNetworkStatusChange 取代浏览器的 navigator.onLine 与 window 事件。
 */
@injectable()
export class AbpInternetConnectionService {
  private readonly onlineRef = shallowRef(true)
  private readonly networkTypeRef = shallowRef('unknown')
  private readonly listeners = new Set<(online: boolean, networkType: string) => void>()
  private listening = false

  public readonly networkStatus$: ComputedRef<boolean> = computed(() => this.onlineRef.value)

  public readonly networkType$: ComputedRef<string> = computed(() => this.networkTypeRef.value)

  private readonly handleNetworkChange = (result: UniNetworkResult): void => {
    this.apply(result)
  }

  public constructor() {
    if (typeof uni !== 'undefined') {
      this.listen()
      void this.refresh()
    }
  }

  public get isOnline(): boolean {
    return this.onlineRef.value
  }

  public get networkType(): string {
    return this.networkTypeRef.value
  }

  /** 主动读取当前网络类型并更新状态。 */
  public refresh(): Promise<void> {
    if (typeof uni === 'undefined' || typeof uni.getNetworkType !== 'function') {
      return Promise.resolve()
    }
    return new Promise((resolve) => {
      uni.getNetworkType({
        success: (result) => {
          this.apply({ networkType: result.networkType })
          resolve()
        },
        fail: () => {
          resolve()
        },
      })
    })
  }

  public onChange(listener: (online: boolean, networkType: string) => void): () => void {
    this.listeners.add(listener)
    return () => {
      this.listeners.delete(listener)
    }
  }

  public dispose(): void {
    if (
      this.listening &&
      typeof uni !== 'undefined' &&
      typeof uni.offNetworkStatusChange === 'function'
    ) {
      uni.offNetworkStatusChange(this.handleNetworkChange)
    }
    this.listening = false
  }

  private apply(result: UniNetworkResult): void {
    const online = result.isConnected ?? result.networkType !== 'none'
    const networkType = result.networkType
    if (online === this.onlineRef.value && networkType === this.networkTypeRef.value) {
      return
    }
    this.networkTypeRef.value = networkType
    this.onlineRef.value = online
    for (const listener of Array.from(this.listeners)) {
      listener(online, networkType)
    }
  }

  private listen(): void {
    if (
      this.listening ||
      typeof uni === 'undefined' ||
      typeof uni.onNetworkStatusChange !== 'function'
    ) {
      return
    }
    uni.onNetworkStatusChange(this.handleNetworkChange)
    this.listening = true
  }
}
