/** 可替换的时钟服务，业务代码用它获取当前时间以便测试。 */
export interface AbpClock {
  now(): Date
}
