import { afterEach, describe, expect, it, vi } from 'vitest'
import { AbpInternetConnectionService } from '../../public-api'

describe('AbpInternetConnectionService', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('reads network type and reacts to uni network status events', async () => {
    let changeHandler: ((result: { isConnected: boolean; networkType: string }) => void) | undefined
    const off = vi.fn<(callback: unknown) => void>()
    vi.stubGlobal('uni', {
      getNetworkType: (options: { success?: (result: { networkType: string }) => void }) => {
        options.success?.({ networkType: 'wifi' })
      },
      onNetworkStatusChange: (
        callback: (result: { isConnected: boolean; networkType: string }) => void,
      ) => {
        changeHandler = callback
      },
      offNetworkStatusChange: off,
    })
    const connection = new AbpInternetConnectionService()
    await connection.refresh()
    const changes: Array<[boolean, string]> = []
    const stop = connection.onChange((online, networkType) => {
      changes.push([online, networkType])
    })

    expect(connection.isOnline).toBe(true)
    expect(connection.networkType).toBe('wifi')
    expect(connection.networkStatus$.value).toBe(true)
    expect(connection.networkType$.value).toBe('wifi')

    changeHandler?.({ isConnected: false, networkType: 'none' })
    expect(connection.isOnline).toBe(false)
    expect(connection.networkType).toBe('none')
    expect(connection.networkStatus$.value).toBe(false)

    changeHandler?.({ isConnected: true, networkType: '4g' })
    expect(connection.isOnline).toBe(true)
    expect(changes).toEqual([
      [false, 'none'],
      [true, '4g'],
    ])

    stop()
    changeHandler?.({ isConnected: false, networkType: 'none' })
    expect(changes).toHaveLength(2)
    connection.dispose()
    expect(off).toHaveBeenCalledWith(expect.any(Function))
    connection.dispose()
    expect(off).toHaveBeenCalledTimes(1)
  })

  it('resolves refresh safely when uni network APIs are unavailable', async () => {
    vi.stubGlobal('uni', {})
    const connection = new AbpInternetConnectionService()
    await expect(connection.refresh()).resolves.toBeUndefined()
    expect(connection.networkType).toBe('unknown')
    connection.dispose()
  })
})
