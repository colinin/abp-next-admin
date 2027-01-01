import type { AbpPackageUpdateKind } from './usePackageUpdate'

function download(
  url: string,
  fileName: string,
  onProgress: (progress: number) => void,
): Promise<string> {
  return new Promise((resolve, reject) => {
    const task = plus.downloader.createDownload(
      url,
      { filename: `_doc/${fileName}` },
      (file, status) => {
        if (status >= 200 && status < 300 && file.filename) {
          resolve(file.filename)
          return
        }
        reject(new Error(`Download failed with status ${status}`))
      },
    )
    task.addEventListener('statechanged', (file) => {
      const totalSize = file.totalSize ?? 0
      if (totalSize > 0) {
        const downloadedSize = file.downloadedSize ?? 0
        onProgress(Math.min(99, Math.floor((downloadedSize / totalSize) * 100)))
      }
    })
    task.start()
  })
}

function install(
  filePath: string,
  kind: AbpPackageUpdateKind,
  forceUpdate: boolean,
): Promise<void> {
  return new Promise((resolve, reject) => {
    plus.runtime.install(
      filePath,
      { force: kind === 'wgt' && forceUpdate },
      () => {
        resolve()
        if (kind === 'wgt') {
          plus.runtime.restart()
        }
      },
      () => {
        reject(new Error('Install failed'))
      },
    )
  })
}

export function useAppPackage() {
  return { download, install }
}
