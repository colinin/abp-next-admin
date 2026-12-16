using LINGYUN.Abp.OperationRateLimiting;
using LINGYUN.Abp.OperationRateLimitingManagement.Dtos;
using LINGYUN.Abp.OperationRateLimitingManagement.Permissions;
using Microsoft.AspNetCore.Authorization;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using Volo.Abp;
using Volo.Abp.Application.Dtos;
using Volo.Abp.Application.Services;

namespace LINGYUN.Abp.OperationRateLimitingManagement;

[Authorize(OperationRateLimitingManagementPermissions.Policies.Default)]
public class OperationRateLimitingPolicyAppService :
    ApplicationService,
    IOperationRateLimitingPolicyAppService
{
    protected IOperationRateLimitingPolicyRecordRepository PolicyRepository { get; }

    public OperationRateLimitingPolicyAppService(
        IOperationRateLimitingPolicyRecordRepository policyRepository)
    {
        PolicyRepository = policyRepository;
    }

    public async virtual Task<PagedResultDto<OperationRateLimitingPolicyDto>> GetListAsync(
        GetOperationRateLimitingPoliciesInput input)
    {
        using (CurrentTenant.Change(null))
        {
            var totalCount = await PolicyRepository.GetCountAsync(input.Filter);
            var policies = await PolicyRepository.GetListAsync(
                input.Filter,
                input.Sorting,
                input.MaxResultCount,
                input.SkipCount);

            return new PagedResultDto<OperationRateLimitingPolicyDto>(
                totalCount,
                policies.Select(ToDto).ToList());
        }
    }

    public async virtual Task<OperationRateLimitingPolicyDto> GetAsync(Guid id)
    {
        using (CurrentTenant.Change(null))
        {
            var policy = await PolicyRepository.GetAsync(id, includeDetails: true);

            return ToDto(policy);
        }
    }

    [Authorize(OperationRateLimitingManagementPermissions.Policies.Create)]
    public async virtual Task<OperationRateLimitingPolicyDto> CreateAsync(
        CreateOperationRateLimitingPolicyDto input)
    {
        using (CurrentTenant.Change(null))
        {
            if (await PolicyRepository.IsNameExistsAsync(input.Name))
            {
                throw new BusinessException(
                    OperationRateLimitingManagementErrorCodes.PolicyNameAlreadyExists)
                    .WithData("Name", input.Name);
            }

            var policy = new OperationRateLimitingPolicyRecord(
                GuidGenerator.Create(),
                input.Name,
                input.DisplayName,
                input.ErrorCode,
                input.IsEnabled,
                (input.Rules ?? new List<OperationRateLimitingRuleDto>())
                    .Select(ToDefinition));

            policy = await PolicyRepository.InsertAsync(policy, autoSave: true);

            return ToDto(policy);
        }
    }

    [Authorize(OperationRateLimitingManagementPermissions.Policies.Update)]
    public async virtual Task<OperationRateLimitingPolicyDto> UpdateAsync(
        Guid id,
        UpdateOperationRateLimitingPolicyDto input)
    {
        using (CurrentTenant.Change(null))
        {
            var policy = await PolicyRepository.GetAsync(id, includeDetails: true);

            if (await PolicyRepository.IsNameExistsAsync(input.Name, policy.Id))
            {
                throw new BusinessException(
                    OperationRateLimitingManagementErrorCodes.PolicyNameAlreadyExists)
                    .WithData("Name", input.Name);
            }

            policy.Update(
                input.Name,
                input.DisplayName,
                input.ErrorCode,
                input.IsEnabled,
                (input.Rules ?? new List<OperationRateLimitingRuleDto>())
                    .Select(ToDefinition));

            policy = await PolicyRepository.UpdateAsync(policy, autoSave: true);

            return ToDto(policy);
        }
    }

    [Authorize(OperationRateLimitingManagementPermissions.Policies.Delete)]
    public async virtual Task DeleteAsync(Guid id)
    {
        using (CurrentTenant.Change(null))
        {
            await PolicyRepository.DeleteAsync(id);
        }
    }

    protected virtual OperationRateLimitingPolicyDto ToDto(
        OperationRateLimitingPolicyRecord policy)
    {
        return new OperationRateLimitingPolicyDto
        {
            Id = policy.Id,
            Name = policy.Name,
            DisplayName = policy.DisplayName,
            ErrorCode = policy.ErrorCode,
            IsEnabled = policy.IsEnabled,
            CreationTime = policy.CreationTime,
            CreatorId = policy.CreatorId,
            LastModificationTime = policy.LastModificationTime,
            LastModifierId = policy.LastModifierId,
            Rules = policy.Rules.Select(ToDto).ToList()
        };
    }

    protected virtual OperationRateLimitingRuleDto ToDto(
        OperationRateLimitingRuleRecord rule)
    {
        return new OperationRateLimitingRuleDto
        {
            Name = rule.Name,
            Algorithm = rule.Algorithm,
            Duration = rule.Duration,
            MaxCount = rule.MaxCount,
            PartitionType = rule.PartitionType,
            PartitionResolverName = rule.PartitionResolverName,
            IsMultiTenancyEnabled = rule.IsMultiTenancyEnabled,
            ErrorCode = rule.ErrorCode,
            Properties = new Dictionary<string, string>(rule.Properties)
        };
    }

    protected virtual OperationRateLimitingRuleDto ToDto(
        OperationRateLimitingRuleDefinition rule)
    {
        return new OperationRateLimitingRuleDto
        {
            Name = rule.Name,
            Algorithm = rule.Algorithm,
            Duration = rule.Duration,
            MaxCount = rule.MaxCount,
            PartitionType = rule.PartitionType,
            PartitionResolverName = rule.PartitionResolverName,
            IsMultiTenancyEnabled = rule.IsMultiTenancyEnabled,
            ErrorCode = rule.ErrorCode,
            Properties = new Dictionary<string, string>(
                rule.Properties ?? new Dictionary<string, string>())
        };
    }

    protected virtual OperationRateLimitingRuleDefinition ToDefinition(
        OperationRateLimitingRuleDto rule)
    {
        return new OperationRateLimitingRuleDefinition(rule.Name, rule.PartitionType)
        {
            Algorithm = rule.Algorithm,
            Duration = rule.Duration,
            MaxCount = rule.MaxCount,
            PartitionResolverName = rule.PartitionResolverName,
            IsMultiTenancyEnabled = rule.IsMultiTenancyEnabled,
            ErrorCode = rule.ErrorCode,
            Properties = new Dictionary<string, string>(
                rule.Properties ?? new Dictionary<string, string>(),
                StringComparer.Ordinal)
        };
    }
}
