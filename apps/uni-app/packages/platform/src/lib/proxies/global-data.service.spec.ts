/* oxlint-disable typescript/no-unsafe-type-assertion -- Narrow injection-token test doubles are intentional in this spec. */
import type { AbpHttp } from '@abp/core'
import { describe, expect, it, vi } from 'vitest'
import { ABP_PLATFORM_REMOTE_SERVICE_NAME, AbpGlobalDataService } from '../../public-api'

describe('AbpGlobalDataService', () => {
  it('reads global dictionaries by id, name and collection', async () => {
    const get = vi.fn<(url: string, options?: unknown) => Promise<unknown>>()
    const http = { get } as unknown as AbpHttp
    const service = new AbpGlobalDataService(http)
    const options = { apiName: ABP_PLATFORM_REMOTE_SERVICE_NAME }

    await service.get('data/1')
    await service.getByName('roles')
    await service.getAll()

    expect(get.mock.calls).toEqual([
      ['/api/platform/global-datas/data%2F1', options],
      ['/api/platform/global-datas/by-name/roles', options],
      ['/api/platform/global-datas/all', options],
    ])
  })
})
