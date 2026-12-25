import { inject, injectable } from 'tsyringe'
import { computed, shallowRef, type ComputedRef } from 'vue'
import type { AbpStorage } from '../models/storage.models'
import { ABP_CONFIG_STATE } from '../tokens/config-state.token'
import { ABP_STORAGE } from '../tokens/storage.token'
import type { AbpConfigStateService } from './config-state.service'

const TIMEZONE_STORAGE_KEY = 'abpTimezone'

/**
 * 应用时区选择，对应 ABP TimezoneService。
 * 只把 Web Cookie 换成跨平台的 ABP_STORAGE；时区来源仍是 UTC 时钟开关、设置项与 IANA 时区。
 */
@injectable()
export class AbpTimezoneService {
  private readonly selected = shallowRef<string | undefined>(undefined)

  public readonly isUtcClockEnabled$: ComputedRef<boolean>
  public readonly timezone$: ComputedRef<string>

  public constructor(
    @inject(ABP_CONFIG_STATE) private readonly configState: AbpConfigStateService,
    @inject(ABP_STORAGE) private readonly storage: AbpStorage,
  ) {
    const saved = this.storage.read<unknown>(TIMEZONE_STORAGE_KEY)
    this.selected.value = typeof saved === 'string' && saved.trim() ? saved : undefined

    this.isUtcClockEnabled$ = computed(() => this.configState.getOne('clock')?.kind === 'Utc')
    this.timezone$ = computed(() => {
      const browserTimezone = this.getBrowserTimezone()
      if (!this.isUtcClockEnabled$.value) {
        return browserTimezone
      }
      return (
        this.selected.value ||
        this.configState.getDeep<string>('timing.timeZone.iana.timeZoneName') ||
        this.configState.getSetting('Abp.Timing.TimeZone') ||
        browserTimezone
      )
    })
  }

  public get timezone(): string {
    return this.timezone$.value
  }

  public get isUtcClockEnabled(): boolean {
    return this.isUtcClockEnabled$.value
  }

  public getBrowserTimezone(): string {
    try {
      return Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC'
    } catch {
      return 'UTC'
    }
  }

  public setTimezone(timezone: string): void {
    if (!this.isUtcClockEnabled$.value) {
      return
    }
    this.selected.value = timezone
    this.storage.write(TIMEZONE_STORAGE_KEY, timezone)
  }
}
