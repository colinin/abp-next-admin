/* oxlint-disable typescript/no-unsafe-type-assertion -- Narrow injection-token test doubles are intentional in this spec. */
import type { AbpHttp } from '@abp/core'
import { describe, expect, it, vi } from 'vitest'
import { ABP_PLATFORM_REMOTE_SERVICE_NAME, AbpPackageService } from '../../public-api'

describe('AbpPackageService', () => {
  it('maps package CRUD, latest lookup and paginated filters', async () => {
    const get = vi.fn<(url: string, options?: unknown) => Promise<unknown>>()
    const post = vi.fn<(url: string, data?: unknown, options?: unknown) => Promise<unknown>>()
    const put = vi.fn<(url: string, data?: unknown, options?: unknown) => Promise<unknown>>()
    const del = vi.fn<(url: string, options?: unknown) => Promise<unknown>>()
    const http = { get, post, put, delete: del } as unknown as AbpHttp
    const service = new AbpPackageService(http)
    const input = {} as never
    const options = { apiName: ABP_PLATFORM_REMOTE_SERVICE_NAME }
    const listInput = {
      filter: 'kit',
      name: 'app',
      note: 'release',
      version: '1.0',
      description: 'app kit',
      forceUpdate: true,
      authors: 'ABP',
      sorting: 'version desc',
      skipCount: 2,
      maxResultCount: 5,
    }

    await service.create(input)
    await service.delete('package/1')
    await service.get('package/1')
    await service.getLatest({ name: 'app/kit', version: '1.0.0+beta' })
    await service.getLatest({ name: 'app' })
    await service.getList(listInput)
    await service.update('package/1', input)

    expect(post.mock.calls).toEqual([['/api/platform/packages', input, options]])
    expect(del.mock.calls).toEqual([['/api/platform/packages/package%2F1', options]])
    expect(get.mock.calls).toEqual([
      ['/api/platform/packages/package%2F1', options],
      ['/api/platform/packages/app%2Fkit/latest/1.0.0%2Bbeta', options],
      ['/api/platform/packages/app/latest', options],
      ['/api/platform/packages', { ...options, params: listInput }],
    ])
    expect(put.mock.calls).toEqual([['/api/platform/packages/package%2F1', input, options]])
  })

  it('maps blob upload, removal and download with uni-app file adapters', async () => {
    const get = vi.fn<(url: string, options?: unknown) => Promise<unknown>>()
    const post = vi.fn<(url: string, data?: unknown, options?: unknown) => Promise<unknown>>()
    const del = vi.fn<(url: string, options?: unknown) => Promise<unknown>>()
    const http = { get, post, delete: del } as unknown as AbpHttp
    const service = new AbpPackageService(http)
    const options = { apiName: ABP_PLATFORM_REMOTE_SERVICE_NAME }
    const uploadOptions = { ...options, requestType: 'upload' }

    await service.uploadBlob('package/1', {
      filePath: '/tmp/app.zip',
      name: 'app.zip',
      size: 1024,
      summary: 'release',
      contentType: 'application/zip',
      createdAt: '2026-01-01T00:00:00Z',
      updatedAt: '2026-01-02T00:00:00Z',
      license: 'MIT',
      authors: 'ABP',
    })
    await service.uploadBlob('package/1', {
      filePath: '/tmp/min.zip',
      name: 'min.zip',
    })
    await service.removeBlob('package/1', 'blob/v1.zip')
    await service.downloadBlob('package/1', 'blob/v1.zip')

    expect(post.mock.calls).toEqual([
      [
        '/api/platform/packages/package%2F1/blob',
        {
          name: 'file',
          filePath: '/tmp/app.zip',
          Name: 'app.zip',
          Size: 1024,
          Summary: 'release',
          ContentType: 'application/zip',
          CreatedAt: '2026-01-01T00:00:00Z',
          UpdatedAt: '2026-01-02T00:00:00Z',
          License: 'MIT',
          Authors: 'ABP',
        },
        uploadOptions,
      ],
      [
        '/api/platform/packages/package%2F1/blob',
        {
          name: 'file',
          filePath: '/tmp/min.zip',
          Name: 'min.zip',
        },
        uploadOptions,
      ],
    ])
    expect(del.mock.calls).toEqual([
      ['/api/platform/packages/package%2F1/blob/blob%2Fv1.zip', options],
    ])
    expect(get.mock.calls).toEqual([
      [
        '/api/platform/packages/package%2F1/blob/blob%2Fv1.zip',
        { ...options, requestType: 'download' },
      ],
    ])
  })
})
