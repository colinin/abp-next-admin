import { afterEach, describe, expect, it, vi } from 'vitest'
import { useWebPackage } from './useWebPackage'

const { download: webDownloadPackage, save: webSavePackage } = useWebPackage()

interface DownloadSuccess {
  statusCode: number
  tempFilePath: string
}

interface DownloadFail {
  errMsg: string
}

interface DownloadProgress {
  progress: number
  totalBytesWritten: number
  totalBytesExpectedToWrite: number
}

interface DownloadOptions {
  url: string
  success: (result: DownloadSuccess) => void
  fail: (error: DownloadFail) => void
}

function stubDownloadFile() {
  let success: ((result: DownloadSuccess) => void) | undefined
  let fail: ((error: DownloadFail) => void) | undefined
  let onProgress: ((result: DownloadProgress) => void) | undefined
  const onProgressUpdate = vi.fn<(callback: (result: DownloadProgress) => void) => void>(
    (callback) => {
      onProgress = callback
    },
  )
  const downloadFile = vi.fn<
    (options: DownloadOptions) => { onProgressUpdate: typeof onProgressUpdate }
  >((options) => {
    success = options.success
    fail = options.fail
    return { onProgressUpdate }
  })
  vi.stubGlobal('uni', { downloadFile })
  return {
    downloadFile,
    onProgressUpdate,
    emitProgress: (result: DownloadProgress) => onProgress?.(result),
    succeed: (result: DownloadSuccess) => success?.(result),
    fail: (error: DownloadFail) => fail?.(error),
  }
}

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('useWebPackage download', () => {
  it('downloads through uni.downloadFile and reports progress', async () => {
    const webDownload = stubDownloadFile()
    const progress: number[] = []
    const promise = webDownloadPackage('https://api.example.com/api/app.apk', (value) =>
      progress.push(value),
    )

    expect(webDownload.downloadFile).toHaveBeenCalledWith(
      expect.objectContaining({
        url: 'https://api.example.com/api/app.apk',
        timeout: 30 * 60 * 1000,
      }),
    )
    expect(webDownload.onProgressUpdate).toHaveBeenCalledTimes(1)

    webDownload.emitProgress({
      progress: 25,
      totalBytesWritten: 25,
      totalBytesExpectedToWrite: 100,
    })
    webDownload.emitProgress({
      progress: Number.NaN,
      totalBytesWritten: 0,
      totalBytesExpectedToWrite: 0,
    })
    webDownload.emitProgress({
      progress: 100,
      totalBytesWritten: 100,
      totalBytesExpectedToWrite: 100,
    })
    webDownload.succeed({ statusCode: 200, tempFilePath: 'blob:https://app.example.com/1' })

    await expect(promise).resolves.toBe('blob:https://app.example.com/1')
    expect(progress).toEqual([25, 0, 99, 100])
  })

  it('falls back to byte counts when the progress percentage is unavailable', async () => {
    const webDownload = stubDownloadFile()
    const progress: number[] = []
    const promise = webDownloadPackage('https://api.example.com/api/app.apk', (value) =>
      progress.push(value),
    )

    webDownload.emitProgress({
      progress: Number.NaN,
      totalBytesWritten: 50,
      totalBytesExpectedToWrite: 200,
    })
    webDownload.emitProgress({
      progress: Number.NaN,
      totalBytesWritten: 0,
      totalBytesExpectedToWrite: 0,
    })
    webDownload.succeed({ statusCode: 200, tempFilePath: 'blob:https://app.example.com/1' })

    await promise
    expect(progress).toEqual([25, 0, 100])
  })

  it('rejects when the HTTP status is not successful', async () => {
    const webDownload = stubDownloadFile()
    const promise = webDownloadPackage('https://api.example.com/api/app.apk', () => {})

    webDownload.succeed({ statusCode: 404, tempFilePath: '' })

    await expect(promise).rejects.toThrow('Download failed with status 404')
  })

  it('rejects when uni.downloadFile fails', async () => {
    const webDownload = stubDownloadFile()
    const promise = webDownloadPackage('https://api.example.com/api/app.apk', () => {})

    webDownload.fail({ errMsg: 'downloadFile:fail network error' })

    await expect(promise).rejects.toThrow('downloadFile:fail network error')
  })
})

describe('useWebPackage save', () => {
  it('saves the downloaded blob through a temporary download link', () => {
    const link = {
      href: '',
      download: '',
      rel: '',
      style: { display: '' },
      click: vi.fn<() => void>(),
      remove: vi.fn<() => void>(),
    }
    const appendChild = vi.fn<(node: typeof link) => void>()
    const createElement = vi.fn<(tag: string) => typeof link>(() => link)
    vi.stubGlobal('document', {
      createElement,
      body: { appendChild },
    })

    webSavePackage('blob:https://app.example.com/1', 'app-1.0.0.apk')

    expect(createElement).toHaveBeenCalledWith('a')
    expect(link.href).toBe('blob:https://app.example.com/1')
    expect(link.download).toBe('app-1.0.0.apk')
    expect(link.rel).toBe('noopener')
    expect(link.style.display).toBe('none')
    expect(appendChild).toHaveBeenCalledWith(link)
    expect(link.click).toHaveBeenCalledTimes(1)
    expect(link.remove).toHaveBeenCalledTimes(1)
  })
})
