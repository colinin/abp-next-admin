import { describe, expect, it } from 'vitest'
import { AbpNotificationContentType, useNotificationContent } from '../../public-api'

describe('useNotificationContent', () => {
  it('keeps text and json content as plain text', () => {
    const { resolveContent } = useNotificationContent()

    expect(
      resolveContent({
        contentType: AbpNotificationContentType.Text,
        message: '<strong>plain text</strong>',
      }),
    ).toEqual({
      kind: 'text',
      richText: false,
      html: '',
      text: '<strong>plain text</strong>',
    })
    expect(
      resolveContent({
        contentType: AbpNotificationContentType.Json,
        message: '{"taskId":1}',
      }),
    ).toEqual({
      kind: 'json',
      richText: false,
      html: '',
      text: '{"taskId":1}',
    })
  })

  it('passes html content to the rich text component as-is', () => {
    const { resolveContent } = useNotificationContent()

    expect(
      resolveContent({
        contentType: AbpNotificationContentType.Html,
        message: '<p>Task <strong>assigned</strong></p>',
      }),
    ).toEqual({
      kind: 'html',
      richText: true,
      html: '<p>Task <strong>assigned</strong></p>',
      text: '<p>Task <strong>assigned</strong></p>',
    })
  })

  it('renders markdown content to html for the rich text component', () => {
    const { resolveContent } = useNotificationContent()

    const content = resolveContent({
      contentType: AbpNotificationContentType.Markdown,
      message: '# Task assigned\n\nPlease review **this task** and [open it](https://example.com).',
    })

    expect(content.kind).toBe('markdown')
    expect(content.richText).toBe(true)
    expect(content.html).toContain('<h1>Task assigned</h1>')
    expect(content.html).toContain('<strong>this task</strong>')
    expect(content.html).toContain('href="https://example.com"')
    expect(content.text).toContain('# Task assigned')
  })
})
