import { computed, shallowRef, watch } from 'vue'
import type { ComputedRef, ShallowRef } from 'vue'
import { deepEqual } from './object-utils'

/**
 * Vue 响应式版本的内部状态存储，对应 ABP 的 InternalStore 思路。
 * 写操作总是替换顶层引用；select 返回带缓存比较的 ComputedRef。
 */
export class ReactiveStore<State extends object> {
  private readonly value: ShallowRef<State>

  public constructor(initialState: State) {
    this.value = shallowRef(initialState)
  }

  public get state(): State {
    return this.value.value
  }

  public set(next: State): void {
    this.value.value = next
  }

  public patch(patch: Partial<State>): void {
    this.value.value = { ...this.state, ...patch }
  }

  public reset(initialState: State): void {
    this.value.value = initialState
  }

  public select<Slice>(
    selector: (state: State) => Slice,
    equals: (previous: Slice, next: Slice) => boolean = deepEqual,
  ): ComputedRef<Slice> {
    let previous: Slice
    let initialized = false
    return computed(() => {
      const next = selector(this.value.value)
      if (initialized && equals(previous, next)) {
        return previous
      }
      previous = next
      initialized = true
      return next
    })
  }

  public onChange(listener: (next: State, previous: State) => void): () => void {
    return watch(this.value, (next, previous) => listener(next, previous), { flush: 'sync' })
  }
}
