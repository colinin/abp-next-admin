# LINGYUN.Abp.InternetData

## 介绍

`LINGYUN.Abp.InternetData` 通过 [InternetData](https://internetdata.io/?utm_source=github&utm_medium=referral&utm_campaign=integration-abp-next-admin) 在线接口(HTTPS)解析 IP 地理位置, 并为
`LINGYUN.Abp.IP.Location` 注册位置解析贡献者. 不需要下载和更新离线库, 可与 `LINGYUN.Abp.IP2Region`、`LINGYUN.Abp.MaxMindGeoIP2`
互换使用(备注规则一致).

## 功能

* 未配置 API Key 时返回国家; 使用付费套餐的 API Key 时还会返回省份与城市
* 国家、省份与城市均为英文名称, 因此 `IPLocation:RemoveCountry` 需要配置为 `China`
* 查询结果使用 ABP 分布式缓存, 默认缓存 1 天
* 内网地址不会发送到接口
* 接口异常时记录警告日志, 并由下一个位置解析贡献者处理, 不影响业务流程

> 启用本模块后, 访问者的 IP 地址会发送给第三方服务: [服务条款](https://internetdata.io/terms?utm_source=github&utm_medium=referral&utm_campaign=integration-abp-next-admin)、
> [隐私政策](https://internetdata.io/privacy?utm_source=github&utm_medium=referral&utm_campaign=integration-abp-next-admin).

## 安装

```bash
dotnet add package LINGYUN.Abp.InternetData
```

## 使用

添加 `[DependsOn(typeof(AbpInternetDataModule))]` 到你的模块类上.

```csharp
[DependsOn(typeof(AbpInternetDataModule))]
public class YourModule : AbpModule
{
    // ...
}
```

位置解析贡献者按注册顺序执行, 第一个返回结果的生效. 同时依赖 `AbpIP2RegionModule` 时, 请注意两个模块的依赖顺序.

## 配置项

```json
{
  "InternetData": {
    "ApiKey": "",
    "Timeout": "00:00:03",
    "CacheDuration": "1.00:00:00"
  }
}
```

## 链接

* [English](./README.EN.md)
* [接口文档](https://docs.internetdata.io/api?utm_source=github&utm_medium=referral&utm_campaign=integration-abp-next-admin)
