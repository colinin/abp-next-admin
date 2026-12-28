# LINGYUN.Abp.IP2LocationIO

## 介绍

`LINGYUN.Abp.IP2LocationIO` 通过 [IP2Location.io](https://www.ip2location.io/) 在线接口(HTTPS)解析 IP 地理位置,
并为 `LINGYUN.Abp.IP.Location` 注册位置解析贡献者. 无需维护本地离线库, 可与 `LINGYUN.Abp.IP2Region`、`LINGYUN.Abp.MaxMindGeoIP2`
及 `LINGYUN.Abp.IP2Location` 互换或组合使用(备注规则一致).

## 功能

* 支持免密调用(每日 1,000 次查询), 也支持通过 `Authorization: Bearer <ApiKey>` 使用免费或付费 API Key
* 在 [https://www.ip2location.io/sign-up](https://www.ip2location.io/sign-up) 注册免费 API Key 可获得每月 50,000 次查询(返回国家、省份与城市)
* 国家、省份与城市均为英文名称, 如需隐藏中国国家名可将 `IPLocation:RemoveCountry` 配置为 `China`
* 查询结果使用 ABP 分布式缓存, 默认缓存 1 天, 按 IP2Location.io 服务条款上限为 30 天
* 内网地址不会发送到外部接口
* 非 2xx 响应、JSON `error` 对象或超时均记录警告日志并交由下一个位置解析贡献者处理, 且不缓存失败结果

> 安全提示: 请仅在服务端配置 `IP2LocationIO:ApiKey`, 不要将 API Key 嵌入客户端或前端应用中.
> 启用本模块后, 访问者的公网 IP 地址会发送给 IP2Location.io 接口.

## 安装

```bash
dotnet add package LINGYUN.Abp.IP2LocationIO
```

## 使用

添加 `[DependsOn(typeof(AbpIP2LocationIOModule))]` 到你的模块类上.

```csharp
[DependsOn(typeof(AbpIP2LocationIOModule))]
public class YourModule : AbpModule
{
    // ...
}
```

位置解析贡献者按注册顺序执行, 第一个返回结果的生效. 同时依赖其他位置解析模块时请注意模块依赖顺序.

## 配置项

```json
{
  "IP2LocationIO": {
    "ApiKey": "",
    "Timeout": "00:00:03",
    "CacheDuration": "1.00:00:00"
  }
}
```

## 链接

* [English](./README.EN.md)
* [IP2Location.io 注册(免费 50,000 次/月)](https://www.ip2location.io/sign-up)
* [IP2Location.io API 文档](https://www.ip2location.io/ip2location-documentation)
