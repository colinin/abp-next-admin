# @abp/realtime

## 模块作用

`@abp/realtime` 提供基于 `uni.connectSocket` 的 SignalR JSON Hub 客户端，供业务模块复用。

## 能力

- `AbpSignalRClient`：连接 SignalR JSON Hub，自动处理 `\u001e` 消息分帧与粘包；

## 使用说明

```ts
import { AbpSignalRClient } from '@abp/realtime'

const client = new AbpSignalRClient({
  url: 'https://api.example.com/signalr-hubs/notifications',
  accessTokenFactory: () => accessToken,
})

const off = client.on('get-notification', (notification) => {
  console.log(notification)
})

await client.start()

off()
client.stop()
```

## 测试方法

```powershell
pnpm test
pnpm exec vitest run packages/realtime
pnpm check
```

## 构建方法

```powershell
pnpm build:packages
```

构建入口为 `src/public-api.ts`，输出为 `dist/public-api.js` 与类型声明。
