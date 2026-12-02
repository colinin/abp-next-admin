/**
 * 使用浏览器原生能力保存二进制内容。
 *
 * 不引入 file-saver，避免为一个下载动作增加额外依赖。
 */
export function saveBlob(blob: Blob, fileName: string): void {
  const url = window.URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = decodeURIComponent(fileName);
  document.body.append(link);
  link.click();
  link.remove();
  window.URL.revokeObjectURL(url);
}
