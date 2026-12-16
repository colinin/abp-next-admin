using LINGYUN.Abp.OperationRateLimiting;
using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using Volo.Abp.Application.Dtos;
using Volo.Abp.Validation;

namespace LINGYUN.Abp.OperationRateLimitingManagement.Dtos;

public class OperationRateLimitingRuleDto
{
    [Required]
    [DynamicStringLength(typeof(OperationRateLimitingPolicyConsts), nameof(OperationRateLimitingPolicyConsts.MaxRuleNameLength))]
    public string Name { get; set; } = default!;

    [Required]
    [DynamicStringLength(typeof(OperationRateLimitingPolicyConsts), nameof(OperationRateLimitingPolicyConsts.MaxAlgorithmLength))]
    public string Algorithm { get; set; } = default!;

    public TimeSpan Duration { get; set; }

    [Range(0, int.MaxValue)]
    public int MaxCount { get; set; } = 1;

    public OperationRateLimitingPartitionType PartitionType { get; set; }

    [DynamicStringLength(typeof(OperationRateLimitingPolicyConsts), nameof(OperationRateLimitingPolicyConsts.MaxPartitionResolverNameLength))]
    public string? PartitionResolverName { get; set; }

    public bool IsMultiTenancyEnabled { get; set; }

    [DynamicStringLength(typeof(OperationRateLimitingPolicyConsts), nameof(OperationRateLimitingPolicyConsts.MaxErrorCodeLength))]
    public string? ErrorCode { get; set; }

    public Dictionary<string, string> Properties { get; set; } = new();
}

public class OperationRateLimitingPolicyDto : AuditedEntityDto<Guid>
{
    public string Name { get; set; } = default!;

    public string? DisplayName { get; set; }

    public string? ErrorCode { get; set; }

    public bool IsEnabled { get; set; }

    public List<OperationRateLimitingRuleDto> Rules { get; set; } = new();
}

public abstract class OperationRateLimitingPolicyCreateOrUpdateDto
{
    [Required]
    [DynamicStringLength(typeof(OperationRateLimitingPolicyConsts), nameof(OperationRateLimitingPolicyConsts.MaxNameLength))]
    public string Name { get; set; } = default!;

    [DynamicStringLength(typeof(OperationRateLimitingPolicyConsts), nameof(OperationRateLimitingPolicyConsts.MaxDisplayNameLength))]
    public string? DisplayName { get; set; }

    [DynamicStringLength(typeof(OperationRateLimitingPolicyConsts), nameof(OperationRateLimitingPolicyConsts.MaxErrorCodeLength))]
    public string? ErrorCode { get; set; }

    public bool IsEnabled { get; set; } = true;

    public List<OperationRateLimitingRuleDto> Rules { get; set; } = new();
}

public class CreateOperationRateLimitingPolicyDto : OperationRateLimitingPolicyCreateOrUpdateDto
{
}

public class UpdateOperationRateLimitingPolicyDto : OperationRateLimitingPolicyCreateOrUpdateDto
{
}

public class GetOperationRateLimitingPoliciesInput : PagedAndSortedResultRequestDto
{
    public string? Filter { get; set; }
}
