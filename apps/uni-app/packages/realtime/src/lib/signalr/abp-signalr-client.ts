/** SignalR JSON Hub Protocol 的消息分隔符。 */
export const ABP_SIGNALR_RECORD_SEPARATOR = '\u001e'

export const DEFAULT_ABP_SIGNALR_PING_INTERVAL = 15_000
export const DEFAULT_ABP_SIGNALR_SERVER_TIMEOUT = 30_000
export const DEFAULT_ABP_SIGNALR_HANDSHAKE_TIMEOUT = 15_000
export const DEFAULT_ABP_SIGNALR_RECONNECT_DELAYS: readonly number[] = [
  1_000, 2_000, 5_000, 10_000, 30_000,
]

export type AbpSignalRConnectionState = 'connected' | 'connecting' | 'disconnected' | 'reconnecting'

export interface AbpSignalRClientOptions {
  /** SignalR Hub 的 HTTP(S) 或 WS(S) 地址，也可以传入动态地址函数。 */
  url: string | (() => string | Promise<string>)
  /** 每次建立连接和重连时读取访问令牌；可返回带 Bearer 前缀的值。 */
  accessTokenFactory?: () => string | null | undefined | Promise<string | null | undefined>
  /** 连接断开后是否自动重连，默认开启。 */
  autoReconnect?: boolean
  /** 重连间隔（毫秒），索引超出后复用最后一个值。 */
  reconnectDelays?: readonly number[]
  /** 客户端发送 Ping 的间隔（毫秒），设为 0 关闭。 */
  pingInterval?: number
  /** 等待服务端消息的超时时间（毫秒），设为 0 关闭。 */
  serverTimeout?: number
  /** 等待 SignalR 握手响应的超时时间（毫秒）。 */
  handshakeTimeout?: number
}

interface PendingStart {
  readonly promise: Promise<void>
  resolve(): void
  reject(reason: Error): void
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function toError(value: unknown): Error {
  if (value instanceof Error) {
    return value
  }
  if (typeof value === 'string' && value.trim()) {
    return new Error(value)
  }
  if (isRecord(value)) {
    if (typeof value.message === 'string' && value.message.trim()) {
      return new Error(value.message)
    }
    if (typeof value.errMsg === 'string' && value.errMsg.trim()) {
      return new Error(value.errMsg)
    }
  }
  return new Error('Abp SignalR connection failed.')
}

function toWebSocketUrl(value: string): string {
  const url = value.trim()
  if (!url) {
    throw new Error('Abp SignalR URL must not be empty.')
  }
  if (/^wss?:\/\//i.test(url)) {
    return url
  }
  if (/^https?:\/\//i.test(url)) {
    return url.replace(/^http/i, 'ws')
  }
  throw new Error(`Abp SignalR URL must be absolute: ${url}`)
}

function normalizeAccessToken(token: string | null | undefined): string | undefined {
  const value = token?.trim()
  if (!value) {
    return undefined
  }
  const normalized = value.replace(/^Bearer\s+/i, '').trim()
  return normalized || undefined
}

function appendAccessToken(url: string, token: string | undefined): string {
  if (!token) {
    return url
  }
  const separator = url.includes('?') ? '&' : '?'
  return `${url}${separator}access_token=${encodeURIComponent(token)}`
}

function createPendingStart(): PendingStart {
  const resolvers: {
    resolve?: () => void
    reject?: (reason: Error) => void
  } = {}
  const promise = new Promise<void>((resolve, reject) => {
    resolvers.resolve = resolve
    resolvers.reject = (reason) => reject(reason)
  })
  return {
    promise,
    resolve: () => resolvers.resolve?.(),
    reject: (reason) => resolvers.reject?.(reason),
  }
}

function notifyListeners<T>(listeners: ReadonlySet<(value: T) => void>, value: T): void {
  for (const listener of listeners) {
    try {
      listener(value)
    } catch (error) {
      console.error('[abp.realtime] listener failed.', error)
    }
  }
}

function notifyInvocationListeners(
  listeners: ReadonlySet<(...args: unknown[]) => void>,
  args: readonly unknown[],
): void {
  for (const listener of listeners) {
    try {
      listener(...args)
    } catch (error) {
      console.error('[abp.realtime] invocation listener failed.', error)
    }
  }
}

/**
 * 面向 uni-app 的轻量 SignalR JSON Hub Protocol 客户端。
 *
 * @microsoft/signalr 的默认传输依赖浏览器提供的 fetch/XMLHttpRequest、WebSocket
 * 和 EventSource，不能直接在 App、微信小程序中使用。这里通过 uni.connectSocket
 * 直接连接 Hub，并实现握手、Invocation 分帧、Ping/Pong、超时与自动重连。
 */
export class AbpSignalRClient {
  private readonly url: string | (() => string | Promise<string>)
  private readonly accessTokenFactory: AbpSignalRClientOptions['accessTokenFactory']
  private readonly autoReconnect: boolean
  private readonly reconnectDelays: readonly number[]
  private readonly pingInterval: number
  private readonly serverTimeout: number
  private readonly handshakeTimeout: number
  private readonly invocationListeners = new Map<string, Set<(...args: unknown[]) => void>>()
  private readonly stateListeners = new Set<(state: AbpSignalRConnectionState) => void>()
  private readonly errorListeners = new Set<(error: Error) => void>()

  private connectionState: AbpSignalRConnectionState = 'disconnected'
  private socket: UniNamespace.SocketTask | undefined
  private running = false
  private opening = false
  private connectionAttempt = 0
  private handshakeCompleted = false
  private receiveBuffer = ''
  private reconnectAttempt = 0
  private reconnectTimer: ReturnType<typeof setTimeout> | undefined
  private handshakeTimer: ReturnType<typeof setTimeout> | undefined
  private pingTimer: ReturnType<typeof setInterval> | undefined
  private serverTimeoutTimer: ReturnType<typeof setTimeout> | undefined
  private pendingStart: PendingStart | undefined

  public constructor(options: AbpSignalRClientOptions) {
    this.url = options.url
    this.accessTokenFactory = options.accessTokenFactory
    this.autoReconnect = options.autoReconnect ?? true
    this.reconnectDelays =
      options.reconnectDelays && options.reconnectDelays.length > 0
        ? options.reconnectDelays
        : DEFAULT_ABP_SIGNALR_RECONNECT_DELAYS
    this.pingInterval = Math.max(0, options.pingInterval ?? DEFAULT_ABP_SIGNALR_PING_INTERVAL)
    this.serverTimeout = Math.max(0, options.serverTimeout ?? DEFAULT_ABP_SIGNALR_SERVER_TIMEOUT)
    this.handshakeTimeout = Math.max(
      0,
      options.handshakeTimeout ?? DEFAULT_ABP_SIGNALR_HANDSHAKE_TIMEOUT,
    )
  }

  public get state(): AbpSignalRConnectionState {
    return this.connectionState
  }

  public get isConnected(): boolean {
    return this.connectionState === 'connected'
  }

  /** 订阅服务端 Invocation 方法；返回取消监听函数。 */
  public on(methodName: string, listener: (...args: unknown[]) => void): () => void {
    let listeners = this.invocationListeners.get(methodName)
    if (!listeners) {
      listeners = new Set()
      this.invocationListeners.set(methodName, listeners)
    }
    listeners.add(listener)
    return () => {
      const currentListeners = this.invocationListeners.get(methodName)
      if (!currentListeners) {
        return
      }
      currentListeners.delete(listener)
      if (currentListeners.size === 0) {
        this.invocationListeners.delete(methodName)
      }
    }
  }

  public onStateChange(listener: (state: AbpSignalRConnectionState) => void): () => void {
    this.stateListeners.add(listener)
    return () => this.stateListeners.delete(listener)
  }

  public onError(listener: (error: Error) => void): () => void {
    this.errorListeners.add(listener)
    return () => this.errorListeners.delete(listener)
  }

  /**
   * 建立连接并完成 SignalR 握手。
   * 开启自动重连时，首次连接失败后会持续重试，Promise 在最终连接成功或调用 stop 时结束。
   */
  public start(): Promise<void> {
    const wasDisconnected = this.connectionState === 'disconnected' && !this.socket && !this.opening
    this.running = true
    if (wasDisconnected) {
      this.reconnectAttempt = 0
    }
    this.clearReconnectTimer()

    if (this.connectionState === 'connected') {
      return Promise.resolve()
    }
    if (!this.pendingStart) {
      this.pendingStart = createPendingStart()
    }
    if (!this.socket && !this.opening) {
      if (this.connectionState !== 'connecting') {
        this.setState('connecting')
      }
      void this.openSocket()
    }
    return this.pendingStart.promise
  }

  /** 主动关闭连接并取消重连；不会触发自动重连。 */
  public stop(): void {
    this.running = false
    this.connectionAttempt += 1
    this.opening = false
    this.clearReconnectTimer()
    this.clearConnectionTimers()
    this.handshakeCompleted = false
    this.receiveBuffer = ''
    this.reconnectAttempt = 0
    const socket = this.socket
    this.socket = undefined
    if (socket) {
      this.closeSocket(socket)
    }
    this.rejectPending(new Error('Abp SignalR connection stopped.'))
    this.setState('disconnected')
  }

  private async openSocket(): Promise<void> {
    if (!this.running || this.opening || this.socket) {
      return
    }
    const attempt = ++this.connectionAttempt
    this.opening = true
    try {
      const rawUrl = typeof this.url === 'function' ? await this.url() : this.url
      const token = normalizeAccessToken(await this.accessTokenFactory?.())
      if (!this.running || attempt !== this.connectionAttempt) {
        return
      }

      const socket = uni.connectSocket({
        url: appendAccessToken(toWebSocketUrl(rawUrl), token),
        // 提供 success 回调后 uni 类型声明返回 SocketTask；连接事件仍由 onOpen/onClose 处理。
        success: () => undefined,
      })
      if (!socket) {
        throw new Error('uni.connectSocket did not return a SocketTask.')
      }
      this.socket = socket
      this.receiveBuffer = ''
      this.handshakeCompleted = false
      this.bindSocket(socket)
    } catch (cause) {
      if (attempt !== this.connectionAttempt) {
        return
      }
      const error = toError(cause)
      if (this.socket) {
        this.handleSocketEnd(this.socket, error, true)
      } else {
        this.handleConnectionFailure(error)
      }
    } finally {
      if (attempt === this.connectionAttempt) {
        this.opening = false
      }
    }
  }

  private bindSocket(socket: UniNamespace.SocketTask): void {
    socket.onOpen(() => {
      if (socket !== this.socket || !this.running) {
        return
      }
      this.startHandshakeTimeout()
      this.sendPayload(socket, JSON.stringify({ protocol: 'json', version: 1 }))
    })
    socket.onMessage((result) => {
      if (socket !== this.socket) {
        return
      }
      this.handleRawMessage(socket, result.data)
    })
    socket.onError((result) => {
      if (socket !== this.socket) {
        return
      }
      this.handleSocketEnd(socket, new Error(result.errMsg || 'Abp SignalR WebSocket error.'), true)
    })
    socket.onClose(() => {
      if (socket !== this.socket) {
        return
      }
      this.handleSocketEnd(socket, new Error('Abp SignalR WebSocket closed unexpectedly.'), false)
    })
  }

  private sendPayload(socket: UniNamespace.SocketTask, payload: string): void {
    if (socket !== this.socket) {
      return
    }
    try {
      socket.send({
        data: `${payload}${ABP_SIGNALR_RECORD_SEPARATOR}`,
        fail: (result) => {
          if (socket !== this.socket) {
            return
          }
          this.handleSocketEnd(
            socket,
            new Error(result.errMsg || 'Abp SignalR WebSocket send failed.'),
            true,
          )
        },
      })
    } catch (cause) {
      this.handleSocketEnd(socket, toError(cause), true)
    }
  }

  private handleRawMessage(socket: UniNamespace.SocketTask, data: unknown): void {
    if (socket !== this.socket || !this.running) {
      return
    }
    if (typeof data !== 'string') {
      this.handleSocketEnd(
        socket,
        new Error('Abp SignalR JSON protocol requires text messages.'),
        true,
      )
      return
    }
    if (this.handshakeCompleted) {
      this.resetServerTimeout()
    }

    this.receiveBuffer += data
    const records = this.receiveBuffer.split(ABP_SIGNALR_RECORD_SEPARATOR)
    this.receiveBuffer = records.pop() ?? ''
    for (const record of records) {
      if (!record) {
        continue
      }
      const message = this.parseRecord(socket, record)
      if (!message) {
        return
      }
      if (!this.handshakeCompleted) {
        const handshakeError = message.error
        if (typeof handshakeError === 'string' && handshakeError) {
          this.handleSocketEnd(socket, new Error(handshakeError), true)
          return
        }
        this.completeHandshake()
        if (socket !== this.socket || !this.running) {
          return
        }
        continue
      }
      this.handleMessage(socket, message)
      if (socket !== this.socket) {
        return
      }
    }
  }

  private parseRecord(
    socket: UniNamespace.SocketTask,
    record: string,
  ): Record<string, unknown> | undefined {
    try {
      const message: unknown = JSON.parse(record)
      if (!isRecord(message)) {
        throw new Error('Abp SignalR JSON protocol message must be an object.')
      }
      return message
    } catch (cause) {
      this.handleSocketEnd(socket, toError(cause), true)
      return undefined
    }
  }

  private handleMessage(socket: UniNamespace.SocketTask, message: Record<string, unknown>): void {
    if (message.type === 1) {
      if (typeof message.target !== 'string' || !Array.isArray(message.arguments)) {
        return
      }
      const listeners = this.invocationListeners.get(message.target)
      if (listeners) {
        notifyInvocationListeners(listeners, message.arguments)
      }
      return
    }
    if (message.type === 7) {
      const messageError =
        typeof message.error === 'string' && message.error ? new Error(message.error) : undefined
      this.handleSocketEnd(socket, messageError, true)
    }
  }

  private completeHandshake(): void {
    this.clearHandshakeTimer()
    this.reconnectAttempt = 0
    this.handshakeCompleted = true
    this.setState('connected')
    this.startHeartbeat()
    this.resolvePending()
  }

  private startHeartbeat(): void {
    this.clearHeartbeatTimers()
    if (this.pingInterval > 0) {
      this.pingTimer = setInterval(() => {
        const socket = this.socket
        if (!socket || !this.handshakeCompleted) {
          return
        }
        this.sendPayload(socket, JSON.stringify({ type: 6 }))
      }, this.pingInterval)
    }
    this.resetServerTimeout()
  }

  private resetServerTimeout(): void {
    if (this.serverTimeoutTimer !== undefined) {
      clearTimeout(this.serverTimeoutTimer)
      this.serverTimeoutTimer = undefined
    }
    const socket = this.socket
    if (!socket || !this.handshakeCompleted || this.serverTimeout <= 0) {
      return
    }
    this.serverTimeoutTimer = setTimeout(() => {
      if (socket !== this.socket || !this.handshakeCompleted) {
        return
      }
      this.handleSocketEnd(socket, new Error('Abp SignalR server timeout.'), true)
    }, this.serverTimeout)
  }

  private startHandshakeTimeout(): void {
    this.clearHandshakeTimer()
    if (this.handshakeTimeout <= 0) {
      return
    }
    const socket = this.socket
    if (!socket) {
      return
    }
    this.handshakeTimer = setTimeout(() => {
      if (socket !== this.socket || this.handshakeCompleted) {
        return
      }
      this.handleSocketEnd(socket, new Error('Abp SignalR handshake timeout.'), true)
    }, this.handshakeTimeout)
  }

  private handleSocketEnd(
    socket: UniNamespace.SocketTask,
    error: Error | undefined,
    closeSocket: boolean,
  ): void {
    if (socket !== this.socket) {
      return
    }
    this.socket = undefined
    this.handshakeCompleted = false
    this.receiveBuffer = ''
    this.clearConnectionTimers()
    if (closeSocket) {
      this.closeSocket(socket)
    }
    if (error) {
      notifyListeners(this.errorListeners, error)
    }
    this.handleConnectionLost(error)
  }

  private handleConnectionFailure(error: Error): void {
    this.clearConnectionTimers()
    this.handshakeCompleted = false
    this.receiveBuffer = ''
    notifyListeners(this.errorListeners, error)
    this.handleConnectionLost(error)
  }

  private handleConnectionLost(error?: Error): void {
    if (!this.running) {
      this.setState('disconnected')
      return
    }
    if (this.autoReconnect) {
      this.scheduleReconnect()
      return
    }
    this.running = false
    this.setState('disconnected')
    this.rejectPending(error ?? new Error('Abp SignalR connection closed.'))
  }

  private scheduleReconnect(): void {
    if (!this.running || this.reconnectTimer !== undefined) {
      return
    }
    const index = Math.min(this.reconnectAttempt, this.reconnectDelays.length - 1)
    const delay = this.reconnectDelays[index] ?? DEFAULT_ABP_SIGNALR_RECONNECT_DELAYS[0] ?? 1_000
    this.reconnectAttempt += 1
    this.setState('reconnecting')
    this.reconnectTimer = setTimeout(
      () => {
        this.reconnectTimer = undefined
        if (!this.running || this.socket) {
          return
        }
        void this.openSocket()
      },
      Math.max(0, delay),
    )
  }

  private closeSocket(socket: UniNamespace.SocketTask): void {
    try {
      socket.close({
        code: 1000,
        reason: 'Abp SignalR client closed the connection.',
      })
    } catch {
      // SocketTask 在连接已关闭时可能抛出异常，客户端已经完成本地清理。
    }
  }

  private resolvePending(): void {
    const pendingStart = this.pendingStart
    this.pendingStart = undefined
    pendingStart?.resolve()
  }

  private rejectPending(reason: Error): void {
    const pendingStart = this.pendingStart
    this.pendingStart = undefined
    pendingStart?.reject(reason)
  }

  private setState(next: AbpSignalRConnectionState): void {
    if (this.connectionState === next) {
      return
    }
    this.connectionState = next
    notifyListeners(this.stateListeners, next)
  }

  private clearReconnectTimer(): void {
    if (this.reconnectTimer !== undefined) {
      clearTimeout(this.reconnectTimer)
      this.reconnectTimer = undefined
    }
  }

  private clearHandshakeTimer(): void {
    if (this.handshakeTimer !== undefined) {
      clearTimeout(this.handshakeTimer)
      this.handshakeTimer = undefined
    }
  }

  private clearHeartbeatTimers(): void {
    if (this.pingTimer !== undefined) {
      clearInterval(this.pingTimer)
      this.pingTimer = undefined
    }
    if (this.serverTimeoutTimer !== undefined) {
      clearTimeout(this.serverTimeoutTimer)
      this.serverTimeoutTimer = undefined
    }
  }

  private clearConnectionTimers(): void {
    this.clearHandshakeTimer()
    this.clearHeartbeatTimers()
  }
}
