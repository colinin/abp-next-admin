import { ABP_ROUTER, createAbpApp } from '@abp/core'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { HOME_PAGE } from './routes'
import { provideUniRouter, UniRouterService } from './uni-router.service'

interface UniNavigationOptions {
  readonly url: string
  readonly success?: () => void
  readonly fail?: (error: unknown) => void
}

interface UniNavigateBackOptions {
  readonly delta?: number
  readonly success?: () => void
  readonly fail?: (error: unknown) => void
}

function stubUni(pageCount = 2) {
  const navigateTo = vi.fn<(options: UniNavigationOptions) => void>()
  const redirectTo = vi.fn<(options: UniNavigationOptions) => void>()
  const switchTab = vi.fn<(options: UniNavigationOptions) => void>()
  const reLaunch = vi.fn<(options: UniNavigationOptions) => void>()
  const navigateBack = vi.fn<(options: UniNavigateBackOptions) => void>()
  vi.stubGlobal('uni', { navigateBack, navigateTo, redirectTo, switchTab, reLaunch })
  vi.stubGlobal('getCurrentPages', () => Array.from({ length: pageCount }, () => ({})))
  return { navigateBack, navigateTo, redirectTo, switchTab, reLaunch }
}

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('UniRouterService', () => {
  it('navigates and redirects through the uni-app routing APIs', async () => {
    const { navigateBack, navigateTo, redirectTo } = stubUni()
    navigateTo.mockImplementationOnce((options) => options.success?.())
    redirectTo.mockImplementationOnce((options) => options.success?.())
    navigateBack.mockImplementationOnce((options) => options.success?.())
    const router = new UniRouterService()

    await expect(router.navigateTo('/pages/demo/index')).resolves.toBeUndefined()
    await expect(router.redirectTo('/pages/login/index')).resolves.toBeUndefined()
    await expect(router.navigateBack()).resolves.toBeUndefined()

    expect(navigateTo).toHaveBeenCalledWith(expect.objectContaining({ url: '/pages/demo/index' }))
    expect(redirectTo).toHaveBeenCalledWith(expect.objectContaining({ url: '/pages/login/index' }))
    expect(navigateBack).toHaveBeenCalledWith(expect.objectContaining({ delta: undefined }))
  })

  it('switches to the home tab and falls back to reLaunch', async () => {
    const { switchTab, reLaunch } = stubUni()
    const router = new UniRouterService()
    switchTab.mockImplementationOnce((options) => options.success?.())

    await router.goHome()

    expect(switchTab).toHaveBeenCalledWith(expect.objectContaining({ url: HOME_PAGE }))
    expect(reLaunch).not.toHaveBeenCalled()

    switchTab.mockImplementationOnce((options) => options.fail?.(new Error('not a tab page')))
    reLaunch.mockImplementationOnce((options) => options.success?.())

    await router.goHome()

    expect(reLaunch).toHaveBeenCalledWith(expect.objectContaining({ url: HOME_PAGE }))
  })

  it('rejects with the uni-app navigation failure', async () => {
    const { navigateTo } = stubUni()
    const failure = { errMsg: 'navigateTo:fail' }
    navigateTo.mockImplementationOnce((options) => options.fail?.(failure))
    const router = new UniRouterService()

    await expect(router.navigateTo('/pages/demo/index')).rejects.toBe(failure)
  })

  it('navigates back with the requested delta when a previous page exists', async () => {
    const { navigateBack, switchTab } = stubUni()
    navigateBack.mockImplementationOnce((options) => options.success?.())
    const router = new UniRouterService()

    await router.navigateBack(2)

    expect(navigateBack).toHaveBeenCalledWith(expect.objectContaining({ delta: 2 }))
    expect(switchTab).not.toHaveBeenCalled()
  })

  it('calls navigateBack when the page stack contains only the current page', async () => {
    const { navigateBack, switchTab } = stubUni(1)
    navigateBack.mockImplementationOnce((options) => options.success?.())
    const router = new UniRouterService()

    await router.navigateBack()

    expect(navigateBack).toHaveBeenCalledTimes(1)
    expect(switchTab).not.toHaveBeenCalled()
  })

  it('returns home when the page stack is empty', async () => {
    const { navigateBack, switchTab } = stubUni(0)
    switchTab.mockImplementationOnce((options) => options.success?.())
    const router = new UniRouterService()

    await router.navigateBack()

    expect(navigateBack).not.toHaveBeenCalled()
    expect(switchTab).toHaveBeenCalledWith(expect.objectContaining({ url: HOME_PAGE }))
  })

  it('rejects with the uni-app navigate back failure', async () => {
    const { navigateBack } = stubUni()
    const failure = { errMsg: 'navigateBack:fail' }
    navigateBack.mockImplementationOnce((options) => options.fail?.(failure))
    const router = new UniRouterService()

    await expect(router.navigateBack()).rejects.toBe(failure)
  })
})

describe('provideUniRouter', () => {
  it('registers UniRouterService as ABP_ROUTER', () => {
    const app = createAbpApp(provideUniRouter())
    try {
      expect(app.resolve(ABP_ROUTER)).toBeInstanceOf(UniRouterService)
    } finally {
      app.dispose()
    }
  })
})
