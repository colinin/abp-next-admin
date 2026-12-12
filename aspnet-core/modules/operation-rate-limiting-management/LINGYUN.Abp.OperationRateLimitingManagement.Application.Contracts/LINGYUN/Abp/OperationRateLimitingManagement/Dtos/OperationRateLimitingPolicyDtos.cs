using LINGYUN.Abp.OperationRateLimiting;
using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using Volo.Abp.Application.Dtos;

namespace LINGYUN.Abp.OperationRateLimitingManagement.Dtos;

public class OperationRateLimitingRuleDto
{
    [Required]
    [StringLength(OperationRateLimitingPolicyConsts.MaxRuleNameLength)]
    public string Name { get; set; } = default!;

    [Required]
    [StringLength(OperationRateLimitingPolicyConsts.MaxAlgorithmLength)]
    public string Algorithm { get; set; } = default!;

    public TimeSpan Duration { get; set; }

    [Range(0, int.MaxValue)]
    public int MaxCount { get; set; } = 1;

    public OperationRateLimitingPartitionType PartitionType { get; set; }

    [StringLength(OperationRateLimitingPolicyConsts.MaxPartitionResolverNameLength)]
    public string? PartitionResolverName { get; set; }

    public bool IsMultiTenancyEnabled { get; set; }

    [StringLength(OperationRateLimitingPolicyConsts.MaxErrorCodeLength)]
    public string? ErrorCode { get; set; }

    public Dictionary<string, string> Properties { get; set; } = new();
}

public class OperationRateLimitingPolicyDto : AuditedEntityDto<Guid>
{
    public Guid? TenantId { get; set; }

    public string Name { get; set; } = default!;

    public string? DisplayName { get; set; }

    public string? ErrorCode { get; set; }

    public bool IsEnabled { get; set; }

    public List<OperationRateLimitingRuleDto> Rules { get; set; } = new();
}

public abstract class OperationRateLimitingPolicyCreateOrUpdateDto
{
    public Guid? TenantId { get; set; }

    [Required]
    [StringLength(OperationRateLimitingPolicyConsts.MaxNameLength)]
    public string Name { get; set; } = default!;

    [StringLength(OperationRateLimitingPolicyConsts.MaxDisplayNameLength)]
    public string? DisplayName { get; set; }

    [StringLength(OperationRateLimitingPolicyConsts.MaxErrorCodeLength)]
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
    public Guid? TenantId { get; set; }

    public string? Filter { get; set; }
}
