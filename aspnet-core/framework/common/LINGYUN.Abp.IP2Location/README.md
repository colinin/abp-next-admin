# LINGYUN.Abp.IP2Location

## 介绍

`LINGYUN.Abp.IP2Location` 基于官方 [IP2Location.IPGeolocation](https://github.com/ip2location/ip2location-dotnet) .NET 组件,
通过本地 IP2Location BIN 离线库(支持免费的 LITE 与商业版 DB1/DB3/DB5/DB11 等)解析 IP 地理位置,
并为 `LINGYUN.Abp.IP.Location` 注册位置解析贡献者, 可与 `LINGYUN.Abp.IP2Region`、`LINGYUN.Abp.MaxMindGeoIP2` 互换使用(备注规则一致).

## 功能

* 本地读取 IP2Location BIN 离线库(DB1 仅包含国家, DB3/DB5/DB11 包含国家、省份与城市)
* 同时支持 IPv4 与 IPv6 (取决于所下载的 BIN 文件)
* 国家、省份与城市均为英文名称, 如需隐藏中国国家名可将 `IPLocation:RemoveCountry` 配置为 `China`
* 默认启用内存映射(`UseMemoryMappedFile = true`), 查询器为单例且线程安全
* 离线库未配置或文件不存在时使用 `EmptyIP2LocationReader` 并记录警告日志, 交由下一个位置解析贡献者处理, 不阻断业务
* 自动忽略 `-`、`INVALID*` 以及当前 BIN 套餐不支持的字段提示
* 内网与保留地址返回空位置

## 安装

```bash
dotnet add package LINGYUN.Abp.IP2Location
```

## 使用

添加 `[DependsOn(typeof(AbpIP2LocationModule))]` 到你的模块类上.

```csharp
[DependsOn(typeof(AbpIP2LocationModule))]
public class YourModule : AbpModule
{
    // ...
}
```

位置解析贡献者按注册顺序执行, 第一个返回结果的生效. 同时依赖其他位置解析模块时请注意模块依赖顺序.

## 配置项

```json
{
  "IP2Location": {
    "DatabaseFile": "/data/IP2LOCATION-LITE-DB11.IPV6.BIN",
    "UseMemoryMappedFile": true
  }
}
```

## 下载离线库与许可说明

* 免费 IP2Location LITE BIN 文件可直接从 [https://download.ip2location.com/lite/](https://download.ip2location.com/lite/) 下载, 无需注册
* 如需脚本定时自动更新, 可选在 [https://www.ip2location.com/register?id=lite](https://www.ip2location.com/register?id=lite) 注册免费账号获取下载令牌
* DB1 与 DB11 LITE 数据库在每月 1 日和 15 日更新
* IP2Location LITE 采用 [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) 许可协议, 使用免费 LITE 数据库时需保留以下署名:
  [abp-next-admin uses the IP2Location LITE database for IP geolocation](https://www.ip2location.com)

## 链接

* [English](./README.EN.md)
* [IP2Location .NET 组件](https://github.com/ip2location/ip2location-dotnet)
* [IP2Location LITE 下载](https://download.ip2location.com/lite/)
