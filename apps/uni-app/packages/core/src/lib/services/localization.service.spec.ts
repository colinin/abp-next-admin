import { afterEach, describe, expect, it, vi } from 'vitest'
import {
  ABP_CONFIG_STATE,
  ABP_LOCALIZATION,
  ABP_SESSION_STATE,
  AbpLocalizationService,
  createAbpApp,
  provideAbpCore,
  type AbpEnvironment,
} from '../../public-api'

const ENVIRONMENT: AbpEnvironment = {
  production: false,
  application: { name: 'ABP' },
  apis: { default: { url: 'https://api.example.com' } },
  localization: { defaultResourceName: 'Fallback' },
}

describe('AbpLocalizationService', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  // oxlint-disable-next-line unicorn/consistent-function-scoping -- test-local factory.
  function setup(): {
    app: ReturnType<typeof createAbpApp>
    localization: AbpLocalizationService
  } {
    vi.stubGlobal('uni', {
      getStorageSync: () => '',
      setStorageSync: () => undefined,
      removeStorageSync: () => undefined,
      getStorageInfoSync: () => ({ keys: [], currentSize: 0, limitSize: 0 }),
    })
    const app = createAbpApp(provideAbpCore({ environment: ENVIRONMENT }))
    app.resolve(ABP_CONFIG_STATE).setState({
      localization: {
        currentCulture: { cultureName: 'en', isRightToLeft: false },
        defaultResourceName: undefined,
        values: { Legacy: { Old: 'legacy text' } },
        resources: {
          Fallback: { texts: { Title: 'Fallback title' } },
          App: {
            texts: { Hello: 'Hello {0}', Total: 'Total: {0} {1}', Empty: '' },
          },
          Shared: { texts: { Shared: 'shared text' } },
          Inherited: { texts: { Extra: 'extra text' }, baseResources: ['Shared'] },
        },
      },
    })
    return { app, localization: app.resolve(ABP_LOCALIZATION) }
  }

  it('instantiates messages with interpolation and fallbacks', () => {
    const { app, localization } = setup()
    try {
      expect(localization.getLanguage()).toBe('en')
      expect(localization.instant('App::Hello', 'ABP')).toBe('Hello ABP')
      expect(localization.instant('App::Total', 'A', 2)).toBe('Total: A 2')
      expect(localization.instant({ key: 'App::Missing', defaultValue: 'fallback' })).toBe(
        'fallback',
      )
      expect(localization.instant('App::Missing')).toBe('Missing')
      expect(localization.instant('plain text')).toBe('plain text')
      expect(localization.instant('plain {0}', 'ABP')).toBe('plain {0}')
      expect(localization.instant('_::RawKey')).toBe('RawKey')
      expect(localization.instant('::Title')).toBe('Fallback title')
      expect(localization.instant({ key: 'App::Empty', defaultValue: 'empty fallback' })).toBe(
        'empty fallback',
      )
      expect(localization.get('App::Hello', 'Computed').value).toBe('Hello Computed')
      expect(localization.instant('')).toBe('')
      expect(localization.instant(null)).toBe('')
    } finally {
      app.dispose()
    }
  })

  it('resolves inherited baseResources, legacy values and fallback searches', () => {
    const { app, localization } = setup()
    try {
      expect(localization.getResource('Inherited')).toEqual({
        Shared: 'shared text',
        Extra: 'extra text',
      })
      expect(localization.getResource('Legacy')).toEqual({ Old: 'legacy text' })
      expect(localization.getResource('Missing')).toBeUndefined()
      expect(localization.localizeSync('Inherited', 'Shared', 'fallback')).toBe('shared text')
      expect(localization.localizeSync('Inherited', 'Missing', 'fallback')).toBe('fallback')
      expect(localization.localize('App', 'Hello', 'fallback').value).toBe('Hello {0}')
      expect(
        localization.localizeWithFallbackSync(
          ['Missing', 'Inherited'],
          ['Unknown', 'Extra'],
          'fallback',
        ),
      ).toBe('extra text')
      expect(localization.localizeWithFallback(['Missing'], ['Title'], 'fallback').value).toBe(
        'Fallback title',
      )
    } finally {
      app.dispose()
    }
  })

  it('merges added UI localizations over backend resources and updates computed getters', () => {
    const { app, localization } = setup()
    try {
      const hello$ = localization.get('App::Hello', 'X')
      const resource$ = localization.getResource$('App')
      const localized$ = localization.localize('App', 'Added', 'fallback')

      localization.addLocalization([
        {
          culture: 'en',
          resources: [{ resourceName: 'App', texts: { Hello: 'Hi {0}', Added: 'added' } }],
        },
        {
          culture: 'tr',
          resources: [{ resourceName: 'App', texts: { Hello: 'Merhaba {0}' } }],
        },
      ])

      expect(hello$.value).toBe('Hi X')
      expect(resource$.value).toMatchObject({ Hello: 'Hi {0}', Added: 'added' })
      expect(localized$.value).toBe('added')
      expect(localization.instant('App::Added')).toBe('added')

      localization.addLocalization([
        {
          culture: 'en',
          resources: [{ resourceName: 'App', texts: { Hello: 'Hey {0}' } }],
        },
      ])
      expect(hello$.value).toBe('Hey X')
    } finally {
      app.dispose()
    }
  })

  it('switches language through SessionState and keeps language ComputedRefs reactive', () => {
    const { app, localization } = setup()
    try {
      const session = app.resolve(ABP_SESSION_STATE)
      const language$ = localization.getLanguage$()
      const greeting$ = localization.get('App::Hello', 'ABP')
      localization.addLocalization([
        {
          culture: 'tr',
          resources: [{ resourceName: 'App', texts: { Hello: 'Merhaba {0}' } }],
        },
      ])

      expect(language$.value).toBe('en')
      localization.setLanguage('tr')
      expect(session.getLanguage()).toBe('tr')
      expect(localization.currentLanguage).toBe('tr')
      expect(language$.value).toBe('tr')
      expect(greeting$.value).toBe('Merhaba ABP')

      localization.setLanguage('en')
      expect(greeting$.value).toBe('Hello ABP')
    } finally {
      app.dispose()
    }
  })
})
