import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import {
  ABP_CONFIG_STATE,
  ABP_SESSION_STATE,
  AbpConfigStateService,
  createAbpApp,
  getShortDateShortTimeFormat,
  getShortDateFormat,
  getShortTimeFormat,
  provideAbpCore,
  type AbpApplicationConfiguration,
  type AbpEnvironment,
  type AbpRawResponse,
} from '../../public-api'

const ENVIRONMENT: AbpEnvironment = {
  production: false,
  application: { name: 'ABP' },
  apis: { default: { url: 'https://api.example.com' } },
  localization: { defaultResourceName: 'FallbackResource' },
}

const CONFIG: AbpApplicationConfiguration = {
  localization: {
    currentCulture: {
      cultureName: 'en',
      isRightToLeft: false,
      dateTimeFormat: {
        shortDatePattern: 'yyyy-MM-dd',
        shortTimePattern: 'HH:mm tt',
      },
    },
    defaultResourceName: 'App',
  },
  auth: {
    grantedPolicies: { 'Abp.Identity.Users': true, 'App.Delete': false },
  },
  setting: {
    values: {
      'Abp.Timing.TimeZone': 'Asia/Shanghai',
      'App.Title': 'ABP',
      'App.Count': '2',
    },
  },
  currentUser: {
    isAuthenticated: true,
    userName: 'admin',
    roles: ['admin'],
  },
  features: {
    values: { 'App.Feature.One': 'true', 'App.Feature.Two': 'false' },
  },
  globalFeatures: { enabledFeatures: ['Global.One', 'Global.Two'] },
  currentTenant: { id: 'tenant-1', name: 'Acme', isAvailable: true },
  clock: { kind: 'Utc' },
  timing: { timeZone: { iana: { timeZoneName: 'Europe/Istanbul' } } },
}

describe('AbpConfigStateService', () => {
  beforeEach(() => {
    vi.stubGlobal('uni', {
      getStorageSync: () => '',
      setStorageSync: () => undefined,
      removeStorageSync: () => undefined,
      clearStorageSync: () => undefined,
      getStorageInfoSync: () => ({ keys: [], currentSize: 0, limitSize: 0 }),
    })
  })

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  // oxlint-disable-next-line unicorn/consistent-function-scoping -- test-local factory.
  function createState(): { app: ReturnType<typeof createAbpApp>; state: AbpConfigStateService } {
    const app = createAbpApp(provideAbpCore({ environment: ENVIRONMENT }))
    return { app, state: app.resolve(ABP_CONFIG_STATE) }
  }

  it('starts empty and exposes sync getters for configuration, features and settings', () => {
    const { app, state } = createState()
    try {
      expect(state.getAll()).toEqual({})
      state.setState(CONFIG)

      expect(state.getAll()).toBe(CONFIG)
      expect(state.getOne('auth')).toBe(CONFIG.auth)
      expect(state.getDeep('currentUser.userName')).toBe('admin')
      expect(state.getDeep<string>(['setting', 'values', 'App.Title'])).toBe('ABP')
      expect(state.getFeature('App.Feature.One')).toBe('true')
      expect(state.getFeatures(['App.Feature.One', 'App.Feature.Two'])).toEqual({
        'App.Feature.One': 'true',
        'App.Feature.Two': 'false',
      })
      expect(state.getFeatureIsEnabled('App.Feature.One')).toBe(true)
      expect(state.getFeatureIsEnabled('App.Feature.Two')).toBe(false)
      expect(state.getSetting('App.Title')).toBe('ABP')
      expect(state.getSettings('App.')).toEqual({ 'App.Title': 'ABP', 'App.Count': '2' })
      expect(state.getSettings()).toEqual(CONFIG.setting?.values)
      expect(state.getGlobalFeatures()).toEqual(CONFIG.globalFeatures)
      expect(state.getGlobalFeatureIsEnabled('Global.One')).toBe(true)
      expect(state.getGlobalFeatureIsEnabled('Global.Missing')).toBe(false)
      expect(getShortDateFormat(state)).toBe('yyyy-MM-dd')
      expect(getShortTimeFormat(state)).toBe('HH:mm a')
      expect(getShortDateShortTimeFormat(state)).toBe('yyyy-MM-dd HH:mm a')
    } finally {
      app.dispose()
    }
  })

  it('keeps ComputedRef getters in sync with state changes', () => {
    const { app, state } = createState()
    try {
      state.setState(CONFIG)
      const auth$ = state.getOne$('auth')
      const user$ = state.getDeep$<string>('currentUser.userName')
      const feature$ = state.getFeatureIsEnabled$('App.Feature.One')
      const settings$ = state.getSettings$('App.')
      const globals$ = state.getGlobalFeatureIsEnabled$('Global.Two')
      const all$ = state.getAll$()

      expect(auth$.value?.grantedPolicies['Abp.Identity.Users']).toBe(true)
      expect(user$.value).toBe('admin')
      expect(feature$.value).toBe(true)
      expect(settings$.value).toEqual({ 'App.Title': 'ABP', 'App.Count': '2' })
      expect(globals$.value).toBe(true)

      state.patchState({
        features: { values: { 'App.Feature.One': 'false' } },
        globalFeatures: { enabledFeatures: ['Global.One'] },
        setting: { values: { 'App.Title': 'Next' } },
      })

      expect(all$.value.features?.values['App.Feature.One']).toBe('false')
      expect(feature$.value).toBe(false)
      expect(settings$.value).toEqual({ 'App.Title': 'Next' })
      expect(globals$.value).toBe(false)
    } finally {
      app.dispose()
    }
  })

  it('notifies onChange subscribers and supports reset', () => {
    const { app, state } = createState()
    try {
      const seen: string[] = []
      const stop = state.onChange((next) => seen.push(next.currentUser?.userName ?? 'empty'))
      state.setState(CONFIG)
      state.patchState({ currentUser: { isAuthenticated: true, userName: 'next' } })
      state.reset()
      expect(seen).toEqual(['admin', 'next', 'empty'])
      expect(state.getAll()).toEqual({})
      stop()
    } finally {
      app.dispose()
    }
  })

  it('refreshes application configuration and localization through ABP HTTP endpoints', async () => {
    const requested: string[] = []
    vi.stubGlobal('uni', {
      getStorageSync: () => '',
      setStorageSync: () => undefined,
      removeStorageSync: () => undefined,
      clearStorageSync: () => undefined,
      getStorageInfoSync: () => ({ keys: [], currentSize: 0, limitSize: 0 }),
      request: (options: { url: string; success?: (response: AbpRawResponse) => void }) => {
        requested.push(options.url)
        const url = new URL(options.url)
        let data: unknown
        if (url.pathname === '/api/abp/application-configuration') {
          data = {
            ...CONFIG,
            localization: {
              ...CONFIG.localization,
              defaultResourceName: undefined,
            },
          }
        } else {
          const cultureName = url.searchParams.get('cultureName')
          data = {
            currentCulture: { cultureName, isRightToLeft: false },
            resources: {
              Remote: {
                texts: {
                  Greeting: cultureName === 'zh-Hans' ? '你好 {0}' : 'Hello {0}',
                },
              },
            },
          }
        }
        queueMicrotask(() =>
          options.success?.({
            statusCode: 200,
            data,
            header: {},
            cookies: [],
            errMsg: 'request:ok',
          }),
        )
        return { abort: vi.fn<() => void>() }
      },
    })
    const { app, state } = createState()
    try {
      await state.refreshAppState()

      expect(state.getAll().currentUser?.userName).toBe('admin')
      expect(app.resolve(ABP_SESSION_STATE).getTenant()).toEqual(CONFIG.currentTenant)
      expect(state.getOne('localization')?.defaultResourceName).toBe('FallbackResource')
      expect(state.getOne('localization')?.resources?.Remote.texts.Greeting).toBe('Hello {0}')
      expect(requested[0]).toContain('/api/abp/application-configuration?')
      expect(new URL(requested[0] ?? '').searchParams.get('includeLocalizationResources')).toBe(
        'false',
      )
      expect(new URL(requested[1] ?? '').searchParams.get('cultureName')).toBe('en')
      expect(new URL(requested[1] ?? '').searchParams.get('onlyDynamics')).toBe('false')

      await state.refreshLocalization('zh-Hans')
      expect(state.getOne('localization')?.currentCulture?.cultureName).toBe('zh-Hans')
      expect(state.getOne('localization')?.resources?.Remote.texts.Greeting).toBe('你好 {0}')
      expect(state.getOne('localization')?.defaultResourceName).toBe('FallbackResource')
      expect(new URL(requested[2] ?? '').searchParams.get('cultureName')).toBe('zh-Hans')
    } finally {
      app.dispose()
    }
  })
})
