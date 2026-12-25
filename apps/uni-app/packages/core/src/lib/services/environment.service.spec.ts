import { describe, expect, it } from 'vitest'
import {
  ABP_ENVIRONMENT,
  AbpEnvironmentService,
  createAbpApp,
  provideAbpCore,
  type AbpEnvironment,
} from '../../public-api'

const ENVIRONMENT: AbpEnvironment = {
  production: false,
  application: { name: 'ABP' },
  apis: {
    default: { url: 'https://api.example.com' },
    reports: { url: 'https://reports.example.com' },
    empty: { url: '' },
  },
  oAuthConfig: { issuer: 'https://auth.example.com' },
}

describe('AbpEnvironmentService', () => {
  it('starts from ABP_CORE_OPTIONS.environment or an empty environment', () => {
    const configured = new AbpEnvironmentService({ environment: ENVIRONMENT })
    const empty = new AbpEnvironmentService()

    expect(configured.snapshot).toBe(ENVIRONMENT)
    expect(configured.environment$.value).toBe(ENVIRONMENT)
    expect(empty.snapshot).toEqual({
      production: false,
      application: { name: '' },
      apis: { default: { url: '' } },
    })
  })

  it('resolves API URLs with fallback and keeps computed URLs current', () => {
    const service = new AbpEnvironmentService({ environment: ENVIRONMENT })
    const reportsUrl = service.getApiUrl$('reports')

    expect(service.getApiUrl()).toBe('https://api.example.com')
    expect(service.getApiUrl('reports')).toBe('https://reports.example.com')
    expect(service.getApiUrl('empty')).toBe('https://api.example.com')
    expect(service.getApiUrl('missing')).toBe('https://api.example.com')
    expect(reportsUrl.value).toBe('https://reports.example.com')

    service.set({
      ...ENVIRONMENT,
      apis: {
        ...ENVIRONMENT.apis,
        reports: { url: 'https://next.example.com' },
      },
    })
    expect(reportsUrl.value).toBe('https://next.example.com')
    expect(service.environment$.value.apis.reports?.url).toBe('https://next.example.com')
  })

  it('normalizes the OAuth issuer and reacts to replacement', () => {
    const service = new AbpEnvironmentService({ environment: ENVIRONMENT })
    const issuer = service.getIssuer$()

    expect(service.getIssuer()).toBe('https://auth.example.com/')
    expect(issuer.value).toBe('https://auth.example.com/')

    service.set({ ...ENVIRONMENT, oAuthConfig: { issuer: 'https://login.example.com/' } })
    expect(service.getIssuer()).toBe('https://login.example.com/')
    expect(issuer.value).toBe('https://login.example.com/')
    expect(new AbpEnvironmentService().getIssuer()).toBeUndefined()
  })

  it('notifies onChange subscribers and stops after unsubscribing', () => {
    const service = new AbpEnvironmentService()
    const seen: string[] = []
    const stop = service.onChange((next, previous) => {
      seen.push(`${previous.application.name || 'empty'}->${next.application.name}`)
    })

    service.set(ENVIRONMENT)
    service.set({ ...ENVIRONMENT, application: { name: 'Next' } })
    stop()
    service.set({ ...ENVIRONMENT, application: { name: 'Ignored' } })

    expect(seen).toEqual(['empty->ABP', 'ABP->Next'])
  })

  it('is registered as a singleton by provideAbpCore()', () => {
    const app = createAbpApp(provideAbpCore({ environment: ENVIRONMENT }))
    try {
      const service = app.resolve(ABP_ENVIRONMENT)
      expect(service).toBeInstanceOf(AbpEnvironmentService)
      expect(app.resolve(ABP_ENVIRONMENT)).toBe(service)
      expect(service.snapshot).toBe(ENVIRONMENT)
    } finally {
      app.dispose()
    }
  })
})
