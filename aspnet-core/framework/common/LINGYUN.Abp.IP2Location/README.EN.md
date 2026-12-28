# LINGYUN.Abp.IP2Location

## Introduction

`LINGYUN.Abp.IP2Location` resolves IP geolocation offline from an IP2Location BIN database (LITE or commercial DB1/DB3/DB5/DB11, etc.)
using the official [IP2Location.IPGeolocation](https://github.com/ip2location/ip2location-dotnet) .NET library, and registers an IP location
resolve contributor for `LINGYUN.Abp.IP.Location`. It can be used interchangeably with `LINGYUN.Abp.IP2Region` and `LINGYUN.Abp.MaxMindGeoIP2`
(the remarks rules are identical).

## Features

* Reads local IP2Location BIN files offline (DB1 provides country; DB3/DB5/DB11 provide country, region, and city)
* Supports both IPv4 and IPv6 depending on the BIN file you download
* Names are in English, so `IPLocation:RemoveCountry` takes `China` rather than `中国`
* Uses memory-mapped file loading by default (`UseMemoryMappedFile = true`); the reader is a thread-safe singleton
* When the database file is unset or missing, registers `EmptyIP2LocationReader`, logs a warning, and falls through to the next contributor
* Normalizes `-`, `INVALID*`, and unsupported-package placeholder values to empty
* Returns an empty location for private and reserved addresses

## Installation

```bash
dotnet add package LINGYUN.Abp.IP2Location
```

## Usage

Add `[DependsOn(typeof(AbpIP2LocationModule))]` to your module class.

```csharp
[DependsOn(typeof(AbpIP2LocationModule))]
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
  "IP2Location": {
    "DatabaseFile": "/data/IP2LOCATION-LITE-DB11.IPV6.BIN",
    "UseMemoryMappedFile": true
  }
}
```

## Database Download and Attribution

* Free IP2Location LITE BIN files are available at [https://download.ip2location.com/lite/](https://download.ip2location.com/lite/) with no sign-up required
* Optional sign-up at [https://www.ip2location.com/register?id=lite](https://www.ip2location.com/register?id=lite) provides a free download token for scripted updates
* DB1 and DB11 LITE databases are updated on the 1st and 15th of each month
* IP2Location LITE is licensed under [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). Attribution for LITE:
  [abp-next-admin uses the IP2Location LITE database for IP geolocation](https://www.ip2location.com)

## Links

* [中文文档](./README.md)
* [IP2Location .NET library](https://github.com/ip2location/ip2location-dotnet)
* [IP2Location LITE downloads](https://download.ip2location.com/lite/)
