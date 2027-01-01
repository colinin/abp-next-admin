/** 页面路由契约，由主应用实现并注册到 ABP_ROUTER。 */
export interface AbpRouterService {
  /** 保留当前页面并跳转到目标页面。 */
  navigateTo(url: string): Promise<void>
  /** 关闭当前页面并重定向到目标页面。 */
  redirectTo(url: string): Promise<void>
  /** 关闭当前页面，返回上一页面或多级页面，如果没有上级页面，返回到首页 */
  navigateBack(delta?: number): Promise<void>
  /** 切换到首页；宿主没有首页 tab 时回退为重新启动首页。 */
  goHome(): Promise<void>
}
