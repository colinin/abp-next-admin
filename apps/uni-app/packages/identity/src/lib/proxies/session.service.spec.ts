/* oxlint-disable typescript/no-unsafe-type-assertion -- Narrow injection-token test doubles are intentional in this spec. */
import type { AbpHttp } from '@abp/core'
import { describe, expect, it, vi } from 'vitest'
import { ABP_IDENTITY_REMOTE_SERVICE_NAME } from '../../public-api'
import { AbpIdentitySessionService } from './session.service'

describe('AbpIdentitySessionService', () => {
  it('maps session list and revoke actions', async () => {
    const get = vi.fn<(url: string, options?: unknown) => Promise<unknown>>()
    const del = vi.fn<(url: string, options?: unknown) => Promise<unknown>>()
    const http = { get, delete: del } as unknown as AbpHttp
    const service = new AbpIdentitySessionService(http)
    const options = { apiName: ABP_IDENTITY_REMOTE_SERVICE_NAME }
    const listInput = {
      userId: 'user-1',
      device: 'web',
      clientId: 'admin',
      maxResultCount: 10,
      skipCount: 0,
    }

    await service.getList(listInput)
    await service.revoke('session/1')

    expect(get.mock.calls).toEqual([['/api/identity/sessions', { ...options, params: listInput }]])
    expect(del.mock.calls).toEqual([['/api/identity/sessions/session%2F1/revoke', options]])
  })
})
