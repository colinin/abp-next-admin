import {
  defineComponent,
  getCurrentInstance,
  h,
  inject,
  provide,
  ref,
  shallowRef,
  toValue,
} from 'vue'
import type { Component, MaybeRefOrGetter, Ref, ShallowRef } from 'vue'
import AbpPopupView from './abp-popup.vue'

export interface AbpPopupOptions<TData = unknown> {
  /** 传给 wd-popup 的配置。 */
  popupProps?: MaybeRefOrGetter<Record<string, any>>
  /** 传给内容组件的属性。 */
  contentProps?: MaybeRefOrGetter<Record<string, any>>
  initialData?: TData
  /** 是否按受控弹层直接渲染；未设置时自动识别 modelValue。 */
  asShell?: boolean
  onOpenChange?: (opened: boolean) => void
}

export interface AbpPopupState<TData = unknown> {
  /** 弹层是否显示。 */
  opened: boolean
  /** 当前弹层数据。 */
  data: TData | undefined
}

export interface AbpPopupApi<TData = unknown> {
  /** 弹层是否显示。 */
  readonly opened: Ref<boolean>
  /** 当前弹层数据。 */
  readonly data: ShallowRef<TData | undefined>
  /** 打开弹层。 */
  readonly open: (data?: TData) => void
  /** 关闭弹层。 */
  readonly close: () => void
  /** 切换打开和关闭。 */
  readonly toggle: () => void
  /** 更新弹层数据。 */
  readonly setData: (data?: TData) => void
  /** 批量更新弹层状态。 */
  readonly setState: (state: Partial<AbpPopupState<TData>>) => void
}

const ABP_POPUP_API = Symbol('ABP_POPUP_API')

/** 判断组件是否接受 v-model:modelValue。 */
function isControlledShell(component?: Component): boolean {
  if (!component || (typeof component !== 'object' && typeof component !== 'function')) {
    return false
  }
  const props: unknown = Reflect.get(component, 'props')
  if (Array.isArray(props)) {
    return props.includes('modelValue')
  }
  return typeof props === 'object' && props !== null && 'modelValue' in props
}

/** 在弹层内容组件中读取当前弹层的 API。 */
export function useAbpPopupApi<TData = unknown>(): AbpPopupApi<TData> | undefined {
  return inject<AbpPopupApi<TData> | undefined>(ABP_POPUP_API, undefined)
}

/**
 * 创建弹层组件与 API。
 * 传入的组件作为弹层内容，由内部的 wd-popup 管理打开和关闭。
 */
export function useAbpPopup<TData = undefined>(
  content?: Component,
  options: AbpPopupOptions<TData> = {},
): readonly [Component, AbpPopupApi<TData>] {
  return createAbpPopup(content, options)
}

function createAbpPopup<TData>(
  content: Component | undefined,
  options: AbpPopupOptions<TData>,
): readonly [Component, AbpPopupApi<TData>] {
  const opened = ref(false)
  const data: ShallowRef<TData | undefined> = shallowRef<TData | undefined>(options.initialData)
  const asShell = options.asShell ?? isControlledShell(content)

  function setOpened(value: boolean): void {
    if (opened.value === value) {
      return
    }
    opened.value = value
    options.onOpenChange?.(value)
  }

  function open(nextData?: TData): void {
    if (nextData !== undefined) {
      data.value = nextData
    }
    setOpened(true)
  }

  function close(): void {
    setOpened(false)
  }

  function toggle(): void {
    setOpened(!opened.value)
  }

  function setData(nextData?: TData): void {
    data.value = nextData
  }

  function setState(state: Partial<AbpPopupState<TData>>): void {
    if ('data' in state) {
      data.value = state.data
    }
    if (typeof state.opened === 'boolean') {
      setOpened(state.opened)
    }
  }

  const api: AbpPopupApi<TData> = {
    opened,
    data,
    open,
    close,
    toggle,
    setData,
    setState,
  }

  const AbpPopup = defineComponent({
    name: 'AbpPopup',
    inheritAttrs: false,
    setup(_, { attrs, slots }) {
      if (getCurrentInstance()) {
        provide(ABP_POPUP_API, api)
      }
      return () =>
        h(
          AbpPopupView,
          {
            ...attrs,
            opened: opened.value,
            data: data.value,
            content,
            contentProps: toValue(options.contentProps) ?? {},
            popupProps: toValue(options.popupProps) ?? {},
            asShell,
            'onUpdate:opened': setOpened,
          },
          slots,
        )
    },
  })

  return [AbpPopup, api] as const
}
