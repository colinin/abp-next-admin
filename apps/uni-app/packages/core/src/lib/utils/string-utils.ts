/**
 * 替换 {0} / {name} 形式的占位符。
 * 支持占位符两侧的可选引号，并像 ABP 的实现一样把连续空白合并为单个空格。
 */
export function interpolate(text: string, params: readonly (string | number)[]): string {
  return text
    .replace(/(['"])?\{\s*(\d+)\s*\}\1/g, (match, quote: string | undefined, index: string) => {
      const value = params[Number(index)]
      return value === undefined ? match : `${quote ?? ''}${String(value)}${quote ?? ''}`
    })
    .replace(/\s+/g, ' ')
}

/** 根据包含 {name} 占位符的模板，把字符串解析成各占位符的匹配数组。 */
export function createTokenParser(format: string): (input: string) => Record<string, string[]> {
  return (input: string) => {
    const tokens: string[] = []
    const pattern = format
      .replace(/\./g, '\\.')
      .replace(/\{\s?([0-9a-zA-Z]+)\s?\}/g, (_match, token: string) => {
        tokens.push(token)
        return '(.+)'
      })
    const matches = (input.match(pattern) ?? []).slice(1)
    return matches.reduce<Record<string, string[]>>((result, value, index) => {
      const token = tokens[index]
      if (token) {
        result[token] = [...(result[token] ?? []), value].filter(Boolean)
      }
      return result
    }, {})
  }
}

/** 转义 HTML 敏感字符，用于需要在非 DOM 环境安全展示文本的场景。 */
export function escapeHtmlChars(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}
