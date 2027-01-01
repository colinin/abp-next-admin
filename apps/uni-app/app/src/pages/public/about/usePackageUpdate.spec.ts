import { AbpPackageLevel } from '@abp/platform'
import type { AbpPackageBlobDto, AbpPackageDto } from '@abp/platform'
import { describe, expect, it } from 'vitest'
import {
  buildPackageFileName,
  getPackageUrlExtension,
  resolvePackageUpdateTarget,
  resolvePackageUpdateUrl,
} from './usePackageUpdate'

function createBlob(url?: string): AbpPackageBlobDto {
  return {
    name: 'app',
    url,
    downloadCount: 0,
  }
}

function createPackage(overrides: Partial<AbpPackageDto> = {}): AbpPackageDto {
  return {
    concurrencyStamp: 'stamp',
    name: 'com.example.app',
    note: '',
    version: '1.0.0',
    forceUpdate: false,
    level: AbpPackageLevel.Full,
    blobs: [],
    ...overrides,
  }
}

describe('getPackageUrlExtension', () => {
  it('extracts the file extension from the URL path', () => {
    expect(getPackageUrlExtension('api/platform/packages/1/blob/app.apk')).toBe('apk')
    expect(getPackageUrlExtension('https://api.example.com/app.WGT?download=1#latest')).toBe('wgt')
  })

  it('returns null when the path has no valid extension', () => {
    expect(getPackageUrlExtension('api/platform/packages/1/blob/app')).toBeNull()
    expect(getPackageUrlExtension('https://api.example.com/download?file=app.apk')).toBeNull()
    expect(getPackageUrlExtension('https://api.example.com/app.apk/')).toBe('apk')
    expect(getPackageUrlExtension('')).toBeNull()
  })
})

describe('resolvePackageUpdateTarget', () => {
  it('selects an apk blob for a full package', () => {
    const blob = createBlob('api/platform/packages/1/blob/app-release.apk?download=1')
    const target = resolvePackageUpdateTarget(createPackage({ blobs: [blob] }))

    expect(target?.kind).toBe('apk')
    expect(target?.blob).toBe(blob)
    expect(target?.url).toBe(blob.url)
  })

  it('selects a wgt blob for a resource package', () => {
    const blob = createBlob('api/platform/packages/1/blob/app-release.WGT#latest')
    const target = resolvePackageUpdateTarget(
      createPackage({
        level: AbpPackageLevel.Resource,
        blobs: [blob],
      }),
    )

    expect(target?.kind).toBe('wgt')
    expect(target?.blob).toBe(blob)
  })

  it('rejects a blob whose URL suffix conflicts with the package level', () => {
    const apk = createBlob('api/platform/packages/1/blob/app.apk')
    const wgt = createBlob('api/platform/packages/1/blob/app.wgt')

    expect(resolvePackageUpdateTarget(createPackage({ blobs: [wgt] }))).toBeNull()
    expect(
      resolvePackageUpdateTarget(createPackage({ level: AbpPackageLevel.Resource, blobs: [apk] })),
    ).toBeNull()
  })

  it('ignores blobs without URLs and packages with an unsupported level', () => {
    const blob = createBlob()

    expect(resolvePackageUpdateTarget(createPackage({ blobs: [blob] }))).toBeNull()
    expect(resolvePackageUpdateTarget(createPackage({ blobs: [] }))).toBeNull()
    expect(
      resolvePackageUpdateTarget(
        createPackage({
          level: AbpPackageLevel.None,
          blobs: [createBlob('api/platform/packages/1/blob/app.apk')],
        }),
      ),
    ).toBeNull()
  })
})

describe('resolvePackageUpdateUrl', () => {
  it('joins a relative blob URL with the platform API base URL', () => {
    expect(
      resolvePackageUpdateUrl('https://api.example.com/', 'api/platform/packages/1/blob/app.apk'),
    ).toBe('https://api.example.com/api/platform/packages/1/blob/app.apk')
    expect(
      resolvePackageUpdateUrl('https://api.example.com', '/api/platform/packages/1/blob/app.apk'),
    ).toBe('https://api.example.com/api/platform/packages/1/blob/app.apk')
  })

  it('keeps an absolute blob URL unchanged', () => {
    expect(
      resolvePackageUpdateUrl('https://api.example.com', 'https://cdn.example.com/updates/app.apk'),
    ).toBe('https://cdn.example.com/updates/app.apk')
  })
})

describe('buildPackageFileName', () => {
  it('builds a safe local file name with the expected extension', () => {
    expect(buildPackageFileName('com.example.app', '1.2.3', 'apk')).toBe(
      'com.example.app-1.2.3.apk',
    )
    expect(buildPackageFileName('ABP App', '1.0.0', 'wgt')).toBe('ABP-App-1.0.0.wgt')
    expect(buildPackageFileName('', '', 'apk')).toBe('update.apk')
  })
})
