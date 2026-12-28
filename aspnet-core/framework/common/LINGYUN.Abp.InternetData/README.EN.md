# LINGYUN.Abp.InternetData

## Introduction

`LINGYUN.Abp.InternetData` resolves IP geolocation with the [InternetData](https://internetdata.io/?utm_source=github&utm_medium=referral&utm_campaign=integration-abp-next-admin) API over HTTPS and
registers an IP location resolve contributor for `LINGYUN.Abp.IP.Location`. There is no database to download or update, and it
can be used interchangeably with `LINGYUN.Abp.IP2Region` and `LINGYUN.Abp.MaxMindGeoIP2` (the remarks rules are identical).

## Features

* Returns the country without an API key, and the province and city too with the API key of a paid plan
* Names are in English, so `IPLocation:RemoveCountry` takes `China` rather than `中国`
* Keeps answers in ABP's distributed cache, for 1 day by default
* Never sends private addresses to the API
* When the API fails, logs a warning and leaves the address to the next contributor; the request flow is never interrupted

> With this module your visitors' IP addresses are sent to a third party: [terms](https://internetdata.io/terms?utm_source=github&utm_medium=referral&utm_campaign=integration-abp-next-admin),
> [privacy policy](https://internetdata.io/privacy?utm_source=github&utm_medium=referral&utm_campaign=integration-abp-next-admin).

## Installation

```bash
dotnet add package LINGYUN.Abp.InternetData
```

## Usage

Add `[DependsOn(typeof(AbpInternetDataModule))]` to your module class.

```csharp
[DependsOn(typeof(AbpInternetDataModule))]
public class YourModule : AbpModule
{
    // ...
}
```

Contributors run in the order they were registered and the first answer is used, so mind the order when your module also
depends on `AbpIP2RegionModule`.

## Options

```json
{
  "InternetData": {
    "ApiKey": "",
    "Timeout": "00:00:03",
    "CacheDuration": "1.00:00:00"
  }
}
```

## Links

* [中文文档](./README.md)
* [API documentation](https://docs.internetdata.io/api?utm_source=github&utm_medium=referral&utm_campaign=integration-abp-next-admin)
