import { describe, expect, it } from 'vitest'
import {
  createLocalizer,
  createLocalizerWithFallback,
  getLocaleDirection,
  resolveLocalizationResource,
} from '../../public-api'
import type { AbpApplicationLocalizationConfiguration } from '../../public-api'

const localization: AbpApplicationLocalizationConfiguration = {
  defaultResourceName: 'App',
  values: { Legacy: { OldKey: 'legacy-text' } },
  resources: {
    App: { texts: { Welcome: 'Welcome to ABP' } },
    Base: { texts: { Greeting: 'Hello {0}', BaseOnly: 'base' } },
    Child: { texts: { ChildOnly: 'child' }, baseResources: ['Base'] },
    LoopA: { texts: { A: 'a' }, baseResources: ['LoopB'] },
    LoopB: { texts: { B: 'b' }, baseResources: ['LoopA'] },
  },
}

describe('localization utilities', () => {
  it('detects right-to-left locales without DOM access', () => {
    expect(getLocaleDirection('ar')).toBe('rtl')
    expect(getLocaleDirection('fa-AF')).toBe('rtl')
    expect(getLocaleDirection('en-US')).toBe('ltr')
    expect(getLocaleDirection('zh-Hans')).toBe('ltr')
  })

  it('merges baseResources recursively and tolerates cycles', () => {
    const child = resolveLocalizationResource(localization, 'Child')
    expect(child).toEqual({
      Greeting: 'Hello {0}',
      BaseOnly: 'base',
      ChildOnly: 'child',
    })
    const loop = resolveLocalizationResource(localization, 'LoopA')
    expect(loop).toMatchObject({ A: 'a', B: 'b' })
    expect(resolveLocalizationResource(localization, 'Legacy')).toEqual({
      OldKey: 'legacy-text',
    })
    expect(resolveLocalizationResource(undefined, 'Child')).toBeUndefined()
  })

  it('creates a localizer with underscore passthrough and fallbacks', () => {
    const localize = createLocalizer(localization)
    expect(localize('Child', 'Greeting', null)).toBe('Hello {0}')
    expect(localize('_', 'raw-key', 'fallback')).toBe('raw-key')
    expect(localize('Legacy', 'OldKey', 'fallback')).toBe('legacy-text')
    expect(localize('Child', 'Missing', 'fallback')).toBe('fallback')
    expect(localize('Missing', 'Key', null)).toBeNull()
    expect(createLocalizer(undefined)('App', 'Welcome', 'fallback')).toBe('fallback')
  })

  it('searches multiple resources / keys and appends the default resource', () => {
    const localize = createLocalizerWithFallback(localization)
    expect(localize(['Child'], ['Missing', 'ChildOnly'], 'fallback')).toBe('child')
    expect(localize(['Missing'], ['Welcome'], 'fallback')).toBe('Welcome to ABP')
    expect(localize(['Missing'], ['Nope'], 'fallback')).toBe('fallback')
  })
})
