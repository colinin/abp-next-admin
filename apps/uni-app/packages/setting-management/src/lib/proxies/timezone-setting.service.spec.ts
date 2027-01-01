/* oxlint-disable typescript/no-unsafe-type-assertion -- Narrow injection-token test doubles are intentional in this spec. */
import type { AbpHttp } from '@abp/core'
import { describe, expect, it, vi } from 'vitest'
import {
  ABP_SETTING_MANAGEMENT_REMOTE_SERVICE_NAME,
  AbpTimezoneSettingService,
} from '../../public-api'

describe('AbpTimezoneSettingService', () => {
  it('reads system, user and available time zones with the setting-management apiName', async () => {
    const get = vi.fn<(url: string, options?: unknown) => Promise<unknown>>()
    const post = vi.fn<(url: string, data?: unknown, options?: unknown) => Promise<unknown>>()
    const http = { get, post } as unknown as AbpHttp
    const service = new AbpTimezoneSettingService(http)
    const options = { apiName: ABP_SETTING_MANAGEMENT_REMOTE_SERVICE_NAME }
    get.mockResolvedValueOnce('UTC')
    get.mockResolvedValueOnce('Asia/Shanghai')
    get.mockResolvedValueOnce([{ name: 'UTC', value: 'UTC' }])

    await expect(service.getTimeZone()).resolves.toBe('UTC')
    await expect(service.getMyTimeZone()).resolves.toBe('Asia/Shanghai')
    await expect(service.getTimeZones()).resolves.toEqual([{ name: 'UTC', value: 'UTC' }])

    expect(get.mock.calls).toEqual([
      ['/api/setting-management/timezone', options],
      ['/api/setting-management/timezone/my-timezone', options],
      ['/api/setting-management/timezone/timezones', options],
    ])
    expect(post).not.toHaveBeenCalled()
  })

  it('encodes time zones and posts updates without a request body', async () => {
    const get = vi.fn<(url: string, options?: unknown) => Promise<unknown>>()
    const post = vi.fn<(url: string, data?: unknown, options?: unknown) => Promise<unknown>>()
    const http = { get, post } as unknown as AbpHttp
    const service = new AbpTimezoneSettingService(http)
    const options = { apiName: ABP_SETTING_MANAGEMENT_REMOTE_SERVICE_NAME }

    await service.setMyTimeZone('Asia/Shanghai')
    await service.update('America/Argentina/Buenos_Aires')

    expect(post.mock.calls).toEqual([
      ['/api/setting-management/timezone/my-timezone?timezone=Asia%2FShanghai', undefined, options],
      [
        '/api/setting-management/timezone?timezone=America%2FArgentina%2FBuenos_Aires',
        undefined,
        options,
      ],
    ])
    expect(get).not.toHaveBeenCalled()
  })
})
