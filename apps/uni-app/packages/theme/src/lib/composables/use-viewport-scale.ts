import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import type { ComputedRef } from 'vue'

/** 视口上下预留空白总和的默认值（px）。 */
export const DEFAULT_VIEWPORT_SCALE_VERTICAL_GUTTER = 32
/** 判定为平板并允许放大的窗口短边默认阈值（px）。 */
export const DEFAULT_VIEWPORT_SCALE_TABLET_MIN_SIDE = 600
/** 平板场景允许的最大放大倍数默认值。 */
export const DEFAULT_VIEWPORT_SCALE_MAX_SCALE = 1.5

export interface UseViewportScaleOptions {
  /** 设计基准高度（px）；窗口可用高度低于该值时按比例缩小。 */
  referenceHeight: number
  /** 视口上下预留的空白总和（px），默认 DEFAULT_VIEWPORT_SCALE_VERTICAL_GUTTER（32）。 */
  verticalGutter?: number
  /** 窗口短边达到该值后视为平板并允许放大，默认 DEFAULT_VIEWPORT_SCALE_TABLET_MIN_SIDE（600）。 */
  tabletMinSide?: number
  /** 平板场景允许的最大放大倍数，默认 DEFAULT_VIEWPORT_SCALE_MAX_SCALE（1.5）。 */
  maxScale?: number
}

export interface UseViewportScaleReturn {
  /** 根据当前窗口尺寸计算出的整体缩放倍数。 */
  readonly scale: ComputedRef<number>
}

function readViewportSize(): { width: number; height: number } {
  const { windowWidth, windowHeight } = uni.getWindowInfo()
  return { width: windowWidth, height: windowHeight }
}

/**
 * 按窗口尺寸计算整体缩放倍数。
 * 手机横屏或可用高度不足时按比例缩小，平板在可用高度内最多放大到 maxScale 倍。
 * 必须在组件 setup 中调用；挂载时监听 uni.onWindowResize，卸载时取消监听。
 */
export function useViewportScale(options: UseViewportScaleOptions): UseViewportScaleReturn {
  const referenceHeight = Math.max(1, options.referenceHeight)
  const verticalGutter = options.verticalGutter ?? DEFAULT_VIEWPORT_SCALE_VERTICAL_GUTTER
  const tabletMinSide = options.tabletMinSide ?? DEFAULT_VIEWPORT_SCALE_TABLET_MIN_SIDE
  const maxScale = options.maxScale ?? DEFAULT_VIEWPORT_SCALE_MAX_SCALE
  const viewportSize = ref(readViewportSize())

  function handleWindowResize(result: {
    size: { windowWidth: number; windowHeight: number }
  }): void {
    viewportSize.value = {
      width: result.size.windowWidth,
      height: result.size.windowHeight,
    }
  }

  const scale = computed(() => {
    const { width, height } = viewportSize.value
    if (width <= 0 || height <= 0) {
      return 1
    }
    const targetScale = Math.min(width, height) >= tabletMinSide ? maxScale : 1
    const availableHeight = height - verticalGutter
    const fitScale = availableHeight > 0 ? availableHeight / referenceHeight : 1
    return Math.min(targetScale, fitScale)
  })

  onMounted(() => {
    uni.onWindowResize(handleWindowResize)
  })

  onBeforeUnmount(() => {
    uni.offWindowResize(handleWindowResize)
  })

  return { scale }
}
