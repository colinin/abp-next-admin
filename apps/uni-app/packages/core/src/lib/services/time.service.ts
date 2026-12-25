import { inject, injectable } from 'tsyringe'
import { DateTime } from 'luxon'
import { ABP_LOCALIZATION } from '../tokens/localization.token'
import type { AbpLocalizationService } from './localization.service'

/**
 * 时区敏感的日期时间服务，移植自 ABP TimeService。
 * 默认 locale 使用 LocalizationService 的当前语言（未选择时为 'en'）。
 */
@injectable()
export class AbpTimeService {
  public constructor(
    @inject(ABP_LOCALIZATION) private readonly localization: AbpLocalizationService,
  ) {}

  /** 当前时刻，可指定 IANA 时区（如 'UTC'、'Asia/Shanghai'）。 */
  public now(zone = 'local'): DateTime {
    return DateTime.now().setZone(zone)
  }

  public toZone(value: string | Date, zone: string): DateTime {
    return DateTime.fromISO(value instanceof Date ? value.toISOString() : value, {
      zone,
    })
  }

  public format(value: string | Date, format = 'ff', zone = 'local'): string {
    return this.toZone(value, zone).setLocale(this.locale).toFormat(format)
  }

  /** 按目标时区在 1 月 1 日的标准偏移（不使用夏令时）格式化。 */
  public formatDateWithStandardOffset(value: string | Date, format = 'ff', zone?: string): string {
    const utcDate =
      typeof value === 'string'
        ? DateTime.fromISO(value, { zone: 'UTC' })
        : DateTime.fromJSDate(value, { zone: 'UTC' })
    if (!utcDate.isValid) {
      return ''
    }
    const targetZone = zone ?? DateTime.local().zoneName
    const januaryDate = DateTime.fromObject(
      { year: utcDate.year, month: 1, day: 1 },
      { zone: targetZone },
    )
    return utcDate
      .plus({ minutes: januaryDate.offset })
      .setZone('UTC')
      .setLocale(this.locale)
      .toFormat(format)
  }

  /** 保持输入文本的钟面时间，不进行时区换算。 */
  public formatWithoutTimeZone(value: string | Date, format = 'ff'): string {
    const text = value instanceof Date ? value.toISOString() : value
    return DateTime.fromISO(text)
      .setZone('UTC', { keepLocalTime: true })
      .setLocale(this.locale)
      .toFormat(format)
  }

  private get locale(): string {
    return this.localization.getLanguage() || 'en'
  }
}
