import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import {
  ABP_CONFIG_STATE,
  ABP_TIMEZONE,
  AbpTimezoneService,
  createAbpApp,
  provideAbpCore,
  type AbpEnvironment,
} from '../../public-api'

const ENVIRONMENT: AbpEnvironment = {
  production: false,
  application: { name: 'ABP' },
  apis: { default: { url: 'https://api.example.com' } },
}

describe('AbpTimezoneService', () => {
  let values: Map<string, unknown>

  beforeEach(() => {
    values = new Map<string, unknown>()
    vi.stubGlobal('uni', {
      getStorageSync: (key: string) => (values.has(key) ? values.get(key) : ''),
      setStorageSync: (key: string, value: unknown) => {
        values.set(key, value)
      },
      removeStorageSync: (key: string) => {
        values.delete(key)
      },
      clearStorageSync: () => {
        values.clear()
      },
      getStorageInfoSync: () => ({
        keys: [...values.keys()],
        currentSize: 0,
        limitSize: 0,
      }),
    })
  })

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('selects browser timezone outside UTC clock and configured timezone when UTC is enabled', () => {
    const app = createAbpApp(provideAbpCore({ environment: ENVIRONMENT }))
    try {
      const config = app.resolve(ABP_CONFIG_STATE)
      const timezone = app.resolve(ABP_TIMEZONE)
      vi.spyOn(timezone, 'getBrowserTimezone').mockReturnValue('Etc/UTC')
      config.setState({ clock: { kind: 'Local' } })

      expect(timezone.isUtcClockEnabled).toBe(false)
      expect(timezone.timezone).toBe('Etc/UTC')

      config.setState({
        clock: { kind: 'Utc' },
        timing: { timeZone: { iana: { timeZoneName: 'Asia/Shanghai' } } },
        setting: { values: { 'Abp.Timing.TimeZone': 'Europe/Berlin' } },
      })
      expect(timezone.isUtcClockEnabled).toBe(true)
      expect(timezone.isUtcClockEnabled$.value).toBe(true)
      expect(timezone.timezone$.value).toBe('Asia/Shanghai')

      // The setting is used when timing.timeZone.iana is not present.
      config.setState({
        clock: { kind: 'Utc' },
        setting: { values: { 'Abp.Timing.TimeZone': 'Europe/Berlin' } },
      })
      expect(timezone.timezone).toBe('Europe/Berlin')
    } finally {
      app.dispose()
    }
  })

  it('persists a manual timezone only while UTC clock is enabled', () => {
    const app = createAbpApp(provideAbpCore({ environment: ENVIRONMENT }))
    try {
      const config = app.resolve(ABP_CONFIG_STATE)
      const timezone: AbpTimezoneService = app.resolve(ABP_TIMEZONE)
      vi.spyOn(timezone, 'getBrowserTimezone').mockReturnValue('Etc/UTC')
      config.setState({ clock: { kind: 'Local' } })
      timezone.setTimezone('Asia/Tokyo')
      expect(values.has('abpTimezone')).toBe(false)
      expect(timezone.timezone).toBe('Etc/UTC')

      config.setState({ clock: { kind: 'Utc' } })
      timezone.setTimezone('Asia/Tokyo')
      expect(values.get('abpTimezone')).toBe('Asia/Tokyo')
      expect(timezone.timezone).toBe('Asia/Tokyo')

      config.setState({ clock: { kind: 'Local' } })
      expect(timezone.timezone).toBe('Etc/UTC')
      expect(timezone.getBrowserTimezone()).toBe('Etc/UTC')
    } finally {
      app.dispose()
    }
  })
})
