import { afterEach, describe, expect, it, vi } from 'vitest'
import { useAppPackage } from './useAppPackage'

const { download: appDownload, install: appInstall } = useAppPackage()

interface DownloadResult {
  filename?: string
  downloadedSize?: number
  totalSize?: number
}

type DownloadCompleted = (download: DownloadResult, status: number) => void
type DownloadStateChanged = (download: DownloadResult) => void
type InstallSuccess = () => void
type InstallError = (error: unknown) => void

function stubDownloader() {
  let completed: DownloadCompleted | undefined
  let stateChanged: DownloadStateChanged | undefined
  const start = vi.fn<() => void>()
  const addEventListener = vi.fn<(event: string, listener: DownloadStateChanged) => void>(
    (event, listener) => {
      if (event === 'statechanged') {
        stateChanged = listener
      }
    },
  )
  const createDownload = vi.fn<(url: string, options: unknown, cb: DownloadCompleted) => object>(
    (_url, _options, cb) => {
      completed = cb
      return { addEventListener, start }
    },
  )
  vi.stubGlobal('plus', { downloader: { createDownload } })
  return {
    createDownload,
    start,
    emitStateChanged: (download: DownloadResult) => stateChanged?.(download),
    complete: (download: DownloadResult, status: number) => completed?.(download, status),
  }
}

function stubRuntime() {
  let success: InstallSuccess | undefined
  let failed: InstallError | undefined
  const restart = vi.fn<() => void>()
  const install = vi.fn<
    (
      filePath: string,
      options: unknown,
      installSuccess: InstallSuccess,
      installError: InstallError,
    ) => void
  >((_filePath, _options, installSuccess, installError) => {
    success = installSuccess
    failed = installError
  })
  vi.stubGlobal('plus', { runtime: { install, restart } })
  return {
    install,
    restart,
    succeed: () => success?.(),
    fail: (error: unknown) => failed?.(error),
  }
}

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('useAppPackage download', () => {
  it('downloads to the private document directory and reports progress', async () => {
    const downloader = stubDownloader()
    const progress: number[] = []
    const promise = appDownload(
      'https://api.example.com/api/platform/packages/1/blob/app.apk',
      'app-1.0.0.apk',
      (value) => progress.push(value),
    )

    expect(downloader.createDownload).toHaveBeenCalledWith(
      'https://api.example.com/api/platform/packages/1/blob/app.apk',
      { filename: '_doc/app-1.0.0.apk' },
      expect.any(Function),
    )
    expect(downloader.start).toHaveBeenCalledTimes(1)

    downloader.emitStateChanged({ downloadedSize: 25, totalSize: 100 })
    downloader.emitStateChanged({ downloadedSize: 50, totalSize: 0 })
    downloader.emitStateChanged({ downloadedSize: 100, totalSize: 100 })
    downloader.complete({ filename: '_doc/app-1.0.0.apk' }, 200)

    await expect(promise).resolves.toBe('_doc/app-1.0.0.apk')
    expect(progress).toEqual([25, 99])
  })

  it('rejects when the HTTP status is not successful', async () => {
    const downloader = stubDownloader()
    const promise = appDownload('https://api.example.com/app.apk', 'app.apk', () => {})

    downloader.complete({ filename: '_doc/app.apk' }, 404)

    await expect(promise).rejects.toThrow('Download failed with status 404')
  })

  it('rejects when the completed download has no local file name', async () => {
    const downloader = stubDownloader()
    const promise = appDownload('https://api.example.com/app.apk', 'app.apk', () => {})

    downloader.complete({}, 200)

    await expect(promise).rejects.toThrow('Download failed with status 200')
  })
})

describe('useAppPackage install', () => {
  it('installs an apk through the system installer without restarting', async () => {
    const runtime = stubRuntime()
    const promise = appInstall('_doc/app-1.0.0.apk', 'apk', true)

    expect(runtime.install).toHaveBeenCalledWith(
      '_doc/app-1.0.0.apk',
      { force: false },
      expect.any(Function),
      expect.any(Function),
    )
    runtime.succeed()

    await expect(promise).resolves.toBeUndefined()
    expect(runtime.restart).not.toHaveBeenCalled()
  })

  it('installs a wgt with the force option and restarts the app', async () => {
    const runtime = stubRuntime()
    const promise = appInstall('_doc/app-1.0.0.wgt', 'wgt', true)

    expect(runtime.install).toHaveBeenCalledWith(
      '_doc/app-1.0.0.wgt',
      { force: true },
      expect.any(Function),
      expect.any(Function),
    )
    runtime.succeed()

    await expect(promise).resolves.toBeUndefined()
    expect(runtime.restart).toHaveBeenCalledTimes(1)
  })

  it('does not force a wgt install for a normal update', () => {
    const runtime = stubRuntime()
    void appInstall('_doc/app-1.0.0.wgt', 'wgt', false)

    expect(runtime.install).toHaveBeenCalledWith(
      '_doc/app-1.0.0.wgt',
      { force: false },
      expect.any(Function),
      expect.any(Function),
    )
  })

  it('rejects when the runtime reports an install error', async () => {
    const runtime = stubRuntime()
    const promise = appInstall('_doc/app-1.0.0.apk', 'apk', false)

    runtime.fail(new Error('denied'))

    await expect(promise).rejects.toThrow('Install failed')
    expect(runtime.restart).not.toHaveBeenCalled()
  })
})
