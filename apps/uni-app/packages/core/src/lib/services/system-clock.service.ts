import { injectable } from 'tsyringe'
import type { AbpClock } from '../models/clock.models'

/** 基于系统时间的默认 AbpClock 实现。 */
@injectable()
export class SystemClock implements AbpClock {
  public now(): Date {
    return new Date()
  }
}
