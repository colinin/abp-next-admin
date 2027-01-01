import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { AbpSessionStateService, UniStorageService } from '../../public-api'

describe('AbpSessionStateService', () => {
  let values: Map<string, unknown>
  let storage: UniStorageService

  beforeEach(() => {
    values = new Map<string, unknown>()
    vi.stubGlobal('uni', {
      getStorageSync: (key: string) => (values.has(key) ? values.get(key) : ''),
      setStorageSync: (key: string, value: unknown) => {
        values.set(key, value)
      },
      removeStorageSync: (key: string) => {
        values.delete(key)
      },
      clearStorageSync: () => {
        values.clear()
      },
      getStorageInfoSync: () => ({
        keys: [...values.keys()],
        currentSize: 0,
        limitSize: 0,
      }),
    })
    storage = new UniStorageService()
  })

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('starts empty and persists language / tenant changes under abp.session', () => {
    const session = new AbpSessionStateService(storage)
    expect(session.getLanguage()).toBe('')
    expect(session.getTenant()).toBeNull()

    session.setLanguage('zh-Hans')
    const tenant = { id: 'tenant-1', name: 'Acme', isAvailable: true }
    session.setTenant(tenant)

    expect(session.getLanguage()).toBe('zh-Hans')
    expect(session.getTenant()).toEqual(tenant)
    expect(storage.read('abp.session')).toEqual({
      language: 'zh-Hans',
      tenant,
    })
    expect(new AbpSessionStateService(storage).getLanguage()).toBe('zh-Hans')
  })

  it('skips writes for identical language and tenant values', () => {
    const session = new AbpSessionStateService(storage)
    const write = vi.spyOn(storage, 'write')

    session.setLanguage('en')
    session.setLanguage('en')
    session.setTenant({ id: '1', name: 'Acme', isAvailable: true })
    session.setTenant({ id: '1', name: 'Acme', isAvailable: true })
    session.setTenant(null)
    session.setTenant(null)

    expect(write).toHaveBeenCalledTimes(3)
  })

  it('notifies language and tenant listeners until unsubscribed', () => {
    const session = new AbpSessionStateService(storage)
    const languages: string[] = []
    const tenants: Array<string | undefined> = []
    const stopLanguage = session.onLanguageChange((next) => languages.push(next))
    const stopTenant = session.onTenantChange((next) => tenants.push(next?.name))

    session.setLanguage('en')
    session.setLanguage('tr')
    session.setTenant({ id: '1', name: 'Acme', isAvailable: true })
    stopLanguage()
    stopTenant()
    session.setLanguage('de')
    session.setTenant(null)

    expect(languages).toEqual(['en', 'tr'])
    expect(tenants).toEqual(['Acme'])
  })

  it('ignores malformed stored sessions and can clear persisted state', () => {
    storage.write('abp.session', { language: 42, tenant: 'bad' })
    const session = new AbpSessionStateService(storage)
    expect(session.getLanguage()).toBe('')
    expect(session.getTenant()).toBeNull()

    session.setLanguage('en')
    session.clear()
    expect(session.getLanguage()).toBe('')
    expect(session.getTenant()).toBeNull()
    expect(storage.read('abp.session')).toBeUndefined()
  })
})
