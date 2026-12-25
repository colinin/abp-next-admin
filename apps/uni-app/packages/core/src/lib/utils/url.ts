const ABSOLUTE_URL = /^[a-z][a-z\d+.-]*:\/\//i

/** 将 API 根地址与相对路径拼接；已是绝对 URL 或缺少 baseUrl 时原样返回路径。 */
export function withBaseUrl(baseUrl: string, path: string): string {
  if (!path || !baseUrl || ABSOLUTE_URL.test(path) || path.startsWith('//')) {
    return path
  }
  return `${baseUrl.replace(/\/+$/, '')}/${path.replace(/^\/+/, '')}`
}

/** 规范化 OAuth issuer，非空时保证末尾带一个斜杠。 */
export function normalizeIssuer(issuer: string | undefined): string | undefined {
  if (!issuer) {
    return issuer
  }
  return issuer.endsWith('/') ? issuer : `${issuer}/`
}
