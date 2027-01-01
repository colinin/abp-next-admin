function download(url: string, onProgress: (progress: number) => void): Promise<string> {
  return new Promise((resolve, reject) => {
    const task = uni.downloadFile({
      url,
      // H5 适配器按请求总时长计时，放宽默认超时以支持较大的更新包。
      timeout: 30 * 60 * 1000,
      success: (result) => {
        if (result.statusCode < 200 || result.statusCode >= 300 || !result.tempFilePath) {
          reject(new Error(`Download failed with status ${result.statusCode}`))
          return
        }
        onProgress(100)
        resolve(result.tempFilePath)
      },
      fail: (error) => {
        reject(new Error(error.errMsg || 'Download failed'))
      },
    })
    task.onProgressUpdate((result) => {
      const total = result.totalBytesExpectedToWrite
      const progress =
        Number.isFinite(result.progress) && result.progress >= 0
          ? result.progress
          : total > 0
            ? (result.totalBytesWritten / total) * 100
            : 0
      onProgress(Math.min(99, Math.max(0, Math.floor(progress))))
    })
  })
}

function save(tempFilePath: string, fileName: string): void {
  const link = document.createElement('a')
  link.href = tempFilePath
  link.download = fileName
  link.rel = 'noopener'
  link.style.display = 'none'
  document.body.appendChild(link)
  link.click()
  link.remove()
}

export function useWebPackage() {
  return { download, save }
}
