/** 登录组件调用 init 后需要进入的状态。 */
export type AbpAuthMode = 'authenticated' | 'code' | 'password'

export interface AbpAuthLoginInput {
  userName: string
  password: string
}

/** 登录服务契约，由具体认证模块实现。 */
export interface AbpAuthService {
  /** 初始化认证流程：处理回调、恢复会话，或返回当前登录方式。 */
  init(): Promise<AbpAuthMode>
  /** 使用用户名和密码登录。 */
  login(input: AbpAuthLoginInput): Promise<void>
}
