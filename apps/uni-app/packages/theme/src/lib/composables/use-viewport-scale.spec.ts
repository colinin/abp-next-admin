import { afterEach, describe, expect, it, vi } from 'vitest'

const lifecycle = vi.hoisted(() => ({
  onMounted: vi.fn<(callback: () => void) => void>(),
  onBeforeUnmount: vi.fn<(callback: () => void) => void>(),
}))

vi.mock('vue', async (importOriginal) => {
  const actual = await importOriginal<typeof import('vue')>()
  return {
    ...actual,
    onMounted: lifecycle.onMounted,
    onBeforeUnmount: lifecycle.onBeforeUnmount,
  }
})

import {
  DEFAULT_VIEWPORT_SCALE_MAX_SCALE,
  DEFAULT_VIEWPORT_SCALE_TABLET_MIN_SIDE,
  DEFAULT_VIEWPORT_SCALE_VERTICAL_GUTTER,
  useViewportScale,
} from './use-viewport-scale'

interface ResizeResult {
  size: { windowWidth: number; windowHeight: number }
}

function stubWindow(width: number, height: number) {
  let resizeListener: ((result: ResizeResult) => void) | undefined
  const getWindowInfo = vi.fn<() => { windowWidth: number; windowHeight: number }>(() => ({
    windowWidth: width,
    windowHeight: height,
  }))
  const onWindowResize = vi.fn<(listener: (result: ResizeResult) => void) => void>((listener) => {
    resizeListener = listener
  })
  const offWindowResize = vi.fn<(listener: (result: ResizeResult) => void) => void>((listener) => {
    if (resizeListener === listener) {
      resizeListener = undefined
    }
  })
  vi.stubGlobal('uni', { getWindowInfo, onWindowResize, offWindowResize })
  return {
    onWindowResize,
    offWindowResize,
    emitResize: (nextWidth: number, nextHeight: number) => {
      resizeListener?.({ size: { windowWidth: nextWidth, windowHeight: nextHeight } })
    },
  }
}

const OPTIONS = {
  referenceHeight: 540,
  verticalGutter: 32,
  tabletMinSide: 600,
  maxScale: 1.5,
}

describe('useViewportScale', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
    lifecycle.onMounted.mockClear()
    lifecycle.onBeforeUnmount.mockClear()
  })

  it('keeps phones at 1x and shrinks when the viewport height is insufficient', () => {
    const testEnv = stubWindow(390, 844)
    const { scale } = useViewportScale(OPTIONS)

    expect(scale.value).toBe(1)
    lifecycle.onMounted.mock.calls.at(-1)?.[0]?.()
    expect(testEnv.onWindowResize).toHaveBeenCalledTimes(1)
    const listener = testEnv.onWindowResize.mock.calls[0]?.[0]

    testEnv.emitResize(956, 440)
    expect(scale.value).toBeCloseTo((440 - 32) / 540)

    lifecycle.onBeforeUnmount.mock.calls.at(-1)?.[0]?.()
    expect(testEnv.offWindowResize).toHaveBeenCalledWith(listener)
  })

  it('scales tablets up to maxScale and still fits a short landscape window', () => {
    const testEnv = stubWindow(1032, 1376)
    const { scale } = useViewportScale(OPTIONS)

    expect(scale.value).toBeCloseTo(1.5)
    lifecycle.onMounted.mock.calls.at(-1)?.[0]?.()

    testEnv.emitResize(1024, 768)
    expect(scale.value).toBeCloseTo((768 - 32) / 540)
  })

  it('uses defaults for optional options', () => {
    stubWindow(956, 440)
    const { scale } = useViewportScale({ referenceHeight: 540 })

    expect(DEFAULT_VIEWPORT_SCALE_VERTICAL_GUTTER).toBe(32)
    expect(DEFAULT_VIEWPORT_SCALE_TABLET_MIN_SIDE).toBe(600)
    expect(DEFAULT_VIEWPORT_SCALE_MAX_SCALE).toBe(1.5)
    expect(scale.value).toBeCloseTo((440 - 32) / 540)
  })
})
