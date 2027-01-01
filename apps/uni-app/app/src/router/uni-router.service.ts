import { ABP_ROUTER, defineAbpModule, injectable } from '@abp/core'
import type { AbpModule, AbpRouterService } from '@abp/core'
import { HOME_PAGE } from './routes'

@injectable()
export class UniRouterService implements AbpRouterService {
  public navigateTo(url: string): Promise<void> {
    return new Promise((resolve, reject) => {
      uni.navigateTo({
        url,
        success: () => resolve(),
        fail: (error) => reject(error),
      })
    })
  }

  public redirectTo(url: string): Promise<void> {
    return new Promise((resolve, reject) => {
      uni.redirectTo({
        url,
        success: () => resolve(),
        fail: (error) => reject(error),
      })
    })
  }

  public navigateBack(delta?: number): Promise<void> {
    const pages = getCurrentPages()
    if (pages.length > 1) {
      return new Promise((resolve, reject) => {
        uni.navigateBack({
          delta,
          success: () => resolve(),
          fail: (error) => reject(error),
        })
      })
    }
    return this.goHome()
  }

  public goHome(): Promise<void> {
    return new Promise((resolve, reject) => {
      uni.switchTab({
        url: HOME_PAGE,
        success: () => resolve(),
        fail: () => {
          uni.reLaunch({
            url: HOME_PAGE,
            success: () => resolve(),
            fail: (error) => reject(error),
          })
        },
      })
    })
  }
}

/** 注册主应用的 uni-app 路由实现。 */
export function provideUniRouter(): AbpModule {
  return defineAbpModule({
    name: 'app.router',
    providers: [
      { provide: UniRouterService, useClass: UniRouterService },
      { provide: ABP_ROUTER, useExisting: UniRouterService },
    ],
  })
}
