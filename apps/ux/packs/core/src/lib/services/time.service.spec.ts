import { afterEach, describe, expect, it, vi } from 'vitest'
import {
  ABP_CONFIG_STATE,
  ABP_TIME,
  AbpTimeService,
  createAbpApp,
  provideAbpCore,
  type AbpEnvironment,
} from '../../public-api'

const ENVIRONMENT: AbpEnvironment = {
  production: false,
  application: { name: 'ABP' },
  apis: { default: { url: 'https://api.example.com' } },
}

function setup(): { app: ReturnType<typeof createAbpApp>; time: AbpTimeService } {
  vi.stubGlobal('uni', {
    getStorageSync: () => '',
    setStorageSync: () => undefined,
    removeStorageSync: () => undefined,
    getStorageInfoSync: () => ({ keys: [], currentSize: 0, limitSize: 0 }),
  })
  const app = createAbpApp(provideAbpCore({ environment: ENVIRONMENT }))
  app.resolve(ABP_CONFIG_STATE).setState({
    localization: {
      currentCulture: { cultureName: 'en', isRightToLeft: false },
    },
  })
  return { app, time: app.resolve(ABP_TIME) }
}

describe('AbpTimeService', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('creates zoned Luxon DateTime values and converts ISO strings', () => {
    const { app, time } = setup()
    try {
      const now = time.now('UTC')
      expect(now.isValid).toBe(true)
      expect(now.zoneName).toBe('UTC')

      expect(
        time.toZone('2026-01-02T03:04:05.000Z', 'Asia/Shanghai').toFormat('yyyy-LL-dd HH:mm'),
      ).toBe('2026-01-02 11:04')
      expect(time.toZone(new Date('2026-01-02T03:04:05.000Z'), 'UTC').hour).toBe(3)
    } finally {
      app.dispose()
    }
  })

  it('formats with zone, standard offset and without timezone conversion', () => {
    const { app, time } = setup()
    try {
      expect(time.format('2026-01-02T03:04:05.000Z', 'yyyy-LL-dd HH:mm', 'UTC')).toBe(
        '2026-01-02 03:04',
      )
      // Asia/Shanghai uses UTC+8 without DST, including for July dates.
      expect(
        time.formatDateWithStandardOffset(
          '2024-07-01T12:00:00.000Z',
          'yyyy-LL-dd HH:mm',
          'Asia/Shanghai',
        ),
      ).toBe('2024-07-01 20:00')
      expect(time.formatDateWithStandardOffset('2024-07-01T12:00:00.000Z', 'HH:mm', 'UTC')).toBe(
        '12:00',
      )
      expect(time.formatDateWithStandardOffset('invalid', 'HH:mm', 'UTC')).toBe('')
      expect(time.formatWithoutTimeZone('2024-01-02T03:04:05', 'yyyy-LL-dd HH:mm')).toBe(
        '2024-01-02 03:04',
      )
    } finally {
      app.dispose()
    }
  })
})
