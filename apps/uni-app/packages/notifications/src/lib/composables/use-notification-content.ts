import markdownit from 'markdown-it'
import { AbpNotificationContentType } from '../models'

export type AbpNotificationContentKind = 'text' | 'html' | 'markdown' | 'json'

export interface AbpNotificationContentSource {
  contentType: AbpNotificationContentType
  message: string
}

export interface AbpResolvedNotificationContent {
  kind: AbpNotificationContentKind
  richText: boolean
  html: string
  text: string
}

const markdown = markdownit({
  html: true,
  breaks: true,
  linkify: true,
})

/**
 * 通知正文渲染组合式函数。
 * HTML 原样交给富文本组件进行白名单解析，Markdown 先渲染为 HTML；
 * Text 与 Json 保持纯文本，不把内容当作 HTML 执行。
 */
function resolveContent(
  notification: AbpNotificationContentSource,
): AbpResolvedNotificationContent {
  const message = notification.message ?? ''
  switch (notification.contentType) {
    case AbpNotificationContentType.Html: {
      return { kind: 'html', richText: true, html: message, text: message }
    }
    case AbpNotificationContentType.Markdown: {
      return { kind: 'markdown', richText: true, html: markdown.render(message), text: message }
    }
    case AbpNotificationContentType.Json: {
      return { kind: 'json', richText: false, html: '', text: message }
    }
    default: {
      return { kind: 'text', richText: false, html: '', text: message }
    }
  }
}

export function useNotificationContent() {
  return { resolveContent }
}
