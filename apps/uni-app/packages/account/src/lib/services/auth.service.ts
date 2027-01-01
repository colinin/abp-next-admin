export interface AbpAuthLoginInput {
  userName: string
  password: string
}

/** 登录服务契约，由具体认证模块实现。 */
export interface AbpAuthService {
  /** 初始化认证流程，并按当前认证策略执行对应操作。 */
  init(): Promise<void>
  /** 使用用户名和密码登录。 */
  login(input: AbpAuthLoginInput): Promise<void>
}
