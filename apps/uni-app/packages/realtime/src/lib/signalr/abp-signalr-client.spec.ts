import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import {
  ABP_SIGNALR_RECORD_SEPARATOR,
  AbpSignalRClient,
  type AbpSignalRClientOptions,
  type AbpSignalRConnectionState,
} from '../../public-api'

class FakeSocket {
  public readonly sent: (string | ArrayBuffer)[] = []
  public readonly send = vi.fn<(options: UniNamespace.SendSocketMessageOptions) => void>(
    (options) => {
      this.sent.push(options.data)
    },
  )
  public readonly close = vi.fn<(options: UniNamespace.CloseSocketOptions) => void>(() => undefined)
  private openListener: ((result: UniNamespace.OnSocketOpenCallbackResult) => void) | undefined
  private messageListener:
    | ((result: UniNamespace.OnSocketMessageCallbackResult) => void)
    | undefined
  private closeListener: ((result: unknown) => void) | undefined
  private errorListener: ((result: UniNamespace.GeneralCallbackResult) => void) | undefined

  public onOpen(callback: (result: UniNamespace.OnSocketOpenCallbackResult) => void): void {
    this.openListener = callback
  }

  public onMessage(callback: (result: UniNamespace.OnSocketMessageCallbackResult) => void): void {
    this.messageListener = callback
  }

  public onClose(callback: (result: unknown) => void): void {
    this.closeListener = callback
  }

  public onError(callback: (result: UniNamespace.GeneralCallbackResult) => void): void {
    this.errorListener = callback
  }

  public emitOpen(): void {
    this.openListener?.({ header: {} })
  }

  public emitMessage(data: unknown): void {
    this.messageListener?.({ data })
  }

  public emitClose(): void {
    this.closeListener?.({ errMsg: '', code: 1006 })
  }

  public emitError(errMsg = 'socket error'): void {
    this.errorListener?.({ errMsg })
  }
}

function stubSockets() {
  const sockets: FakeSocket[] = []
  const connectSocket = vi.fn<(options: UniNamespace.ConnectSocketOption) => FakeSocket>(() => {
    const socket = new FakeSocket()
    sockets.push(socket)
    return socket
  })
  vi.stubGlobal('uni', { connectSocket })
  return { connectSocket, sockets }
}

function socketAt(sockets: readonly FakeSocket[], index: number): FakeSocket {
  const socket = sockets[index]
  if (!socket) {
    throw new Error(`Expected socket at index ${index}`)
  }
  return socket
}

async function flushPromises(): Promise<void> {
  for (let index = 0; index < 6; index += 1) {
    await Promise.resolve()
  }
}

function captureRejection(promise: Promise<void>): Promise<unknown> {
  return promise.then(
    () => {
      throw new Error('Expected the start promise to reject.')
    },
    (error: unknown) => error,
  )
}

function createPayload(id = 'notification-1') {
  return {
    id,
    data: {
      extraProperties: {
        title: 'Task assigned',
        message: 'Review the new task.',
      },
    },
  }
}

describe('AbpSignalRClient', () => {
  const clients: AbpSignalRClient[] = []

  beforeEach(() => {
    vi.useFakeTimers()
  })

  afterEach(() => {
    for (const client of clients) {
      client.stop()
    }
    clients.length = 0
    vi.useRealTimers()
    vi.unstubAllGlobals()
  })

  function createClient(options: AbpSignalRClientOptions): AbpSignalRClient {
    const client = new AbpSignalRClient(options)
    clients.push(client)
    return client
  }

  it('connects with uni.connectSocket, completes the handshake and dispatches fragmented invocations without payload validation', async () => {
    const { connectSocket, sockets } = stubSockets()
    const stateListener = vi.fn<(state: AbpSignalRConnectionState) => void>()
    const invocationListener = vi.fn<(...args: unknown[]) => void>()
    const client = createClient({
      url: 'https://api.example.com/signalr-hubs/notifications',
      accessTokenFactory: () => 'Bearer token-1',
      autoReconnect: false,
    })
    client.onStateChange(stateListener)
    client.on('get-notification', invocationListener)

    const startPromise = client.start()
    const secondStart = client.start()
    expect(secondStart).toBe(startPromise)
    await flushPromises()

    expect(connectSocket).toHaveBeenCalledTimes(1)
    expect(connectSocket.mock.calls[0]?.[0]?.url).toBe(
      'wss://api.example.com/signalr-hubs/notifications?access_token=token-1',
    )
    expect(client.state).toBe('connecting')

    const socket = socketAt(sockets, 0)
    socket.emitOpen()
    expect(socket.sent).toEqual([`{"protocol":"json","version":1}${ABP_SIGNALR_RECORD_SEPARATOR}`])

    socket.emitMessage(`{}${ABP_SIGNALR_RECORD_SEPARATOR}`)
    await startPromise
    expect(client.state).toBe('connected')
    expect(client.isConnected).toBe(true)

    const payload = createPayload()
    const invocation = JSON.stringify({
      type: 1,
      target: 'get-notification',
      arguments: [payload],
    })
    const record = `${invocation}${ABP_SIGNALR_RECORD_SEPARATOR}`
    socket.emitMessage(record.slice(0, 24))
    expect(invocationListener).not.toHaveBeenCalled()
    socket.emitMessage(`${record.slice(24)}{"type":6}${ABP_SIGNALR_RECORD_SEPARATOR}`)
    expect(invocationListener).toHaveBeenCalledOnce()
    expect(invocationListener).toHaveBeenCalledWith(payload)

    client.stop()
    expect(client.state).toBe('disconnected')
    expect(socket.close).toHaveBeenCalledOnce()
    expect(stateListener.mock.calls.map(([state]) => state)).toEqual([
      'connecting',
      'connected',
      'disconnected',
    ])
  })

  it('rejects the start promise when the server rejects the handshake', async () => {
    const { sockets } = stubSockets()
    const errorListener = vi.fn<(error: Error) => void>()
    const client = createClient({
      url: 'https://api.example.com/signalr-hubs/notifications',
      autoReconnect: false,
    })
    client.onError(errorListener)

    const startPromise = client.start()
    const startError = captureRejection(startPromise)
    await flushPromises()
    const socket = socketAt(sockets, 0)
    socket.emitOpen()
    socket.emitMessage(`{"error":"Unauthorized"}${ABP_SIGNALR_RECORD_SEPARATOR}`)

    expect(await startError).toEqual(new Error('Unauthorized'))
    expect(errorListener).toHaveBeenCalledOnce()
    expect(errorListener.mock.calls[0]?.[0].message).toBe('Unauthorized')
    expect(client.state).toBe('disconnected')
    expect(socket.close).toHaveBeenCalledOnce()
  })

  it('reconnects after a close and refreshes the access token for the new socket', async () => {
    const { connectSocket, sockets } = stubSockets()
    const accessTokenFactory = vi
      .fn<() => string>()
      .mockReturnValueOnce('first-token')
      .mockReturnValueOnce('second-token')
    const client = createClient({
      url: () => 'https://api.example.com/signalr-hubs/notifications',
      accessTokenFactory,
      autoReconnect: true,
      reconnectDelays: [1_000],
    })

    const startPromise = client.start()
    await flushPromises()
    const firstSocket = socketAt(sockets, 0)
    firstSocket.emitOpen()
    firstSocket.emitMessage(`{}${ABP_SIGNALR_RECORD_SEPARATOR}`)
    await startPromise
    expect(accessTokenFactory).toHaveBeenCalledTimes(1)

    firstSocket.emitClose()
    expect(client.state).toBe('reconnecting')
    await vi.advanceTimersByTimeAsync(999)
    expect(connectSocket).toHaveBeenCalledTimes(1)
    await vi.advanceTimersByTimeAsync(1)
    await flushPromises()

    expect(connectSocket).toHaveBeenCalledTimes(2)
    expect(connectSocket.mock.calls[1]?.[0]?.url).toBe(
      'wss://api.example.com/signalr-hubs/notifications?access_token=second-token',
    )
    expect(accessTokenFactory).toHaveBeenCalledTimes(2)
    const secondSocket = socketAt(sockets, 1)
    secondSocket.emitOpen()
    secondSocket.emitMessage(`{}${ABP_SIGNALR_RECORD_SEPARATOR}`)
    await flushPromises()
    expect(client.state).toBe('connected')

    client.stop()
    await vi.advanceTimersByTimeAsync(60_000)
    expect(connectSocket).toHaveBeenCalledTimes(2)
  })

  it('sends client pings and detects the server timeout', async () => {
    const { sockets } = stubSockets()
    const errorListener = vi.fn<(error: Error) => void>()
    const client = createClient({
      url: 'https://api.example.com/signalr-hubs/notifications',
      autoReconnect: false,
      pingInterval: 1_000,
      serverTimeout: 2_500,
      handshakeTimeout: 0,
    })
    client.onError(errorListener)

    const startPromise = client.start()
    await flushPromises()
    const socket = socketAt(sockets, 0)
    socket.emitOpen()
    socket.emitMessage(`{}${ABP_SIGNALR_RECORD_SEPARATOR}`)
    await startPromise

    await vi.advanceTimersByTimeAsync(2_000)
    expect(
      socket.sent.filter((payload) => payload === `{"type":6}${ABP_SIGNALR_RECORD_SEPARATOR}`),
    ).toHaveLength(2)
    socket.emitMessage(`{"type":6}${ABP_SIGNALR_RECORD_SEPARATOR}`)
    await vi.advanceTimersByTimeAsync(2_000)
    expect(client.state).toBe('connected')

    await vi.advanceTimersByTimeAsync(500)
    expect(client.state).toBe('disconnected')
    expect(errorListener).toHaveBeenCalledWith(new Error('Abp SignalR server timeout.'))
    expect(socket.close).toHaveBeenCalled()
  })

  it('rejects a start that does not receive the handshake response in time', async () => {
    const { sockets } = stubSockets()
    const client = createClient({
      url: 'https://api.example.com/signalr-hubs/notifications',
      autoReconnect: false,
      handshakeTimeout: 500,
    })

    const startPromise = client.start()
    const startError = captureRejection(startPromise)
    await flushPromises()
    socketAt(sockets, 0).emitOpen()
    await vi.advanceTimersByTimeAsync(500)

    expect(await startError).toEqual(new Error('Abp SignalR handshake timeout.'))
    expect(client.state).toBe('disconnected')
  })

  it('stops a pending start without scheduling a reconnect', async () => {
    const { connectSocket, sockets } = stubSockets()
    const client = createClient({
      url: 'https://api.example.com/signalr-hubs/notifications',
      autoReconnect: true,
      reconnectDelays: [1_000],
    })

    const startPromise = client.start()
    const startError = captureRejection(startPromise)
    await flushPromises()
    const socket = socketAt(sockets, 0)
    socket.emitOpen()
    client.stop()

    expect(await startError).toEqual(new Error('Abp SignalR connection stopped.'))
    expect(client.state).toBe('disconnected')
    expect(socket.close).toHaveBeenCalled()
    await vi.advanceTimersByTimeAsync(2_000)
    expect(connectSocket).toHaveBeenCalledTimes(1)
  })
})
