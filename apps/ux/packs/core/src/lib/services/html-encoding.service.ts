import { injectable } from 'tsyringe'

/** 纯字符串 HTML 实体编解码，不依赖 DOM。 */
@injectable()
export class AbpHtmlEncodingService {
  public encode(value: string): string {
    if (!value) {
      return value
    }
    return value
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;')
  }

  public decode(value: string): string {
    if (!value) {
      return value
    }
    return value
      .replace(/&lt;/g, '<')
      .replace(/&gt;/g, '>')
      .replace(/&quot;/g, '"')
      .replace(/&#39;/g, "'")
      .replace(/&amp;/g, '&')
  }
}
