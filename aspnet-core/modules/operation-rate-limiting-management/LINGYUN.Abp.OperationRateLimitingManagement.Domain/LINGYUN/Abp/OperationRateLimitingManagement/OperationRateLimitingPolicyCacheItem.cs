using LINGYUN.Abp.OperationRateLimiting;
using System;
using System.Collections.Generic;
using Volo.Abp.Caching;

namespace LINGYUN.Abp.OperationRateLimitingManagement;

[CacheName("OperationRateLimitingPolicies")]
public class OperationRateLimitingPolicyCacheItem
{
    public Dictionary<Guid, OperationRateLimitingPolicy> Policies { get; set; } = new();
}
