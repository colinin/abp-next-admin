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

function stubUni() {
  const navigateTo = vi.fn<(options: UniNavigationOptions) => void>()
  const redirectTo = vi.fn<(options: UniNavigationOptions) => void>()
  const switchTab = vi.fn<(options: UniNavigationOptions) => void>()
  const reLaunch = vi.fn<(options: UniNavigationOptions) => void>()
  const navigateBack = vi.fn<(options: UniNavigateBackOptions) => void>()
  vi.stubGlobal('uni', { navigateBack, navigateTo, redirectTo, switchTab, reLaunch })
  return { navigateBack, navigateTo, redirectTo, switchTab, reLaunch }
}

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('UniRouterService', () => {
  it('navigates and redirects through the uni-app routing APIs', async () => {
    const { navigateTo, redirectTo } = stubUni()
    navigateTo.mockImplementationOnce((options) => options.success?.())
    redirectTo.mockImplementationOnce((options) => options.success?.())
    const router = new UniRouterService()

    await expect(router.navigateTo('/pages/demo/index')).resolves.toBeUndefined()
    await expect(router.redirectTo('/pages/login/index')).resolves.toBeUndefined()

    expect(navigateTo).toHaveBeenCalledWith(expect.objectContaining({ url: '/pages/demo/index' }))
    expect(redirectTo).toHaveBeenCalledWith(expect.objectContaining({ url: '/pages/login/index' }))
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
