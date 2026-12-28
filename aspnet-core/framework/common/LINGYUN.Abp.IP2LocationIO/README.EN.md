# LINGYUN.Abp.IP2LocationIO

## Introduction

`LINGYUN.Abp.IP2LocationIO` resolves IP geolocation online with the [IP2Location.io](https://www.ip2location.io/) API over HTTPS
and registers an IP location resolve contributor for `LINGYUN.Abp.IP.Location`. There is no local database to download or update,
and it can be used interchangeably or chained with `LINGYUN.Abp.IP2Region`, `LINGYUN.Abp.MaxMindGeoIP2`, and `LINGYUN.Abp.IP2Location`
(the remarks rules are identical).

## Features

* Works keyless (1,000 lookups/day) or with an API key sent via `Authorization: Bearer <ApiKey>`
* A free API key from [https://www.ip2location.io/sign-up](https://www.ip2location.io/sign-up) includes 50,000 lookups/month with country, region, and city
* Names are in English, so `IPLocation:RemoveCountry` takes `China` rather than `中国`
* Keeps answers in ABP's distributed cache, 1 day by default and capped at 30 days per IP2Location.io terms
* Never sends private addresses to the API
* Treats non-2xx responses, JSON `error` payloads, and timeouts as failures: logs a warning, skips caching, and falls through to the next contributor

> Security note: keep `IP2LocationIO:ApiKey` on the server side only and do not embed API keys in client-side applications.
> With this module enabled, visitors' public IP addresses are sent to the IP2Location.io API.

## Installation

```bash
dotnet add package LINGYUN.Abp.IP2LocationIO
```

## Usage

Add `[DependsOn(typeof(AbpIP2LocationIOModule))]` to your module class.

```csharp
[DependsOn(typeof(AbpIP2LocationIOModule))]
public class YourModule : AbpModule
{
    // ...
}
```

Contributors run in the order they were registered and the first answer is used, so mind the order when your module also
depends on another IP location module.

## Options

```json
{
  "IP2LocationIO": {
    "ApiKey": "",
    "Timeout": "00:00:03",
    "CacheDuration": "1.00:00:00"
  }
}
```

## Links

* [中文文档](./README.md)
* [Sign up for a free IP2Location.io API key (50,000 lookups/month)](https://www.ip2location.io/sign-up)
* [IP2Location.io API documentation](https://www.ip2location.io/ip2location-documentation)
