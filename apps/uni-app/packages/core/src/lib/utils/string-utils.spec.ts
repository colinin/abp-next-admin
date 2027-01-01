import { describe, expect, it } from 'vitest'
import { createTokenParser, escapeHtmlChars, interpolate } from '../../public-api'

describe('string utilities', () => {
  it('interpolates positional placeholders and keeps unknown placeholders intact', () => {
    expect(interpolate('Hello {0}, order {1} is {2}', ['ABP', 42])).toBe(
      'Hello ABP, order 42 is {2}',
    )
    expect(interpolate("Say '{0}' to { 1 }", ['hi', 'ABP'])).toBe("Say 'hi' to ABP")
    expect(interpolate('A   spaced\nvalue {0}', ['x'])).toBe('A spaced value x')
  })

  it('parses named placeholders from a tokenized format', () => {
    const parse = createTokenParser('/app/{tenant}/orders/{orderId}')
    expect(parse('/app/acme/orders/42')).toEqual({
      tenant: ['acme'],
      orderId: ['42'],
    })
    expect(parse('/other/path')).toEqual({})
  })

  it('escapes HTML-sensitive characters', () => {
    expect(escapeHtmlChars('<a href="x">&</a>')).toBe('&lt;a href=&quot;x&quot;&gt;&amp;&lt;/a&gt;')
  })
})
