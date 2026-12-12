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
using Volo.Abp.Threading;

namespace LINGYUN.Abp.OperationRateLimitingManagement;

[Authorize(OperationRateLimitingManagementPermissions.Policies.Default)]
public class OperationRateLimitingPolicyAppService :
    ApplicationService,
    IOperationRateLimitingPolicyAppService
{
    protected IOperationRateLimitingPolicyRecordRepository PolicyRepository { get; }

    protected IOperationRateLimitingDynamicPolicyStoreCache StoreCache { get; }

    public OperationRateLimitingPolicyAppService(
        IOperationRateLimitingPolicyRecordRepository policyRepository,
        IOperationRateLimitingDynamicPolicyStoreCache storeCache)
    {
        PolicyRepository = policyRepository;
        StoreCache = storeCache;
    }

    public async virtual Task<PagedResultDto<OperationRateLimitingPolicyDto>> GetListAsync(
        GetOperationRateLimitingPoliciesInput input)
    {
        using (CurrentTenant.Change(null))
        {
            long totalCount;
            List<OperationRateLimitingPolicyRecord> policies;

            if (input.TenantId.HasValue)
            {
                totalCount = await PolicyRepository.GetCountAsync(
                    input.TenantId,
                    input.Filter);
                policies = await PolicyRepository.GetListAsync(
                    input.TenantId,
                    input.Filter,
                    input.Sorting,
                    input.MaxResultCount,
                    input.SkipCount);
            }
            else
            {
                totalCount = await PolicyRepository.GetAllCountAsync(input.Filter);
                policies = await PolicyRepository.GetAllListAsync(
                    input.Filter,
                    input.Sorting,
                    input.MaxResultCount,
                    input.SkipCount);
            }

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
            if (await PolicyRepository.IsNameExistsAsync(input.TenantId, input.Name))
            {
                throw new BusinessException(
                    OperationRateLimitingManagementErrorCodes.PolicyNameAlreadyExists)
                    .WithData("Name", input.Name);
            }

            var policy = new OperationRateLimitingPolicyRecord(
                GuidGenerator.Create(),
                input.TenantId,
                input.Name,
                input.DisplayName,
                input.ErrorCode,
                input.IsEnabled,
                (input.Rules ?? new List<OperationRateLimitingRuleDto>())
                    .Select(ToDefinition));

            await PolicyRepository.InsertAsync(policy, autoSave: true);
            await UpdateCacheAsync(policy, policy.TenantId);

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
            var previousTenantId = policy.TenantId;

            if (await PolicyRepository.IsNameExistsAsync(
                    input.TenantId,
                    input.Name,
                    policy.Id))
            {
                throw new BusinessException(
                    OperationRateLimitingManagementErrorCodes.PolicyNameAlreadyExists)
                    .WithData("Name", input.Name);
            }

            policy.Update(
                input.TenantId,
                input.Name,
                input.DisplayName,
                input.ErrorCode,
                input.IsEnabled,
                (input.Rules ?? new List<OperationRateLimitingRuleDto>())
                    .Select(ToDefinition));

            await PolicyRepository.UpdateAsync(policy, autoSave: true);
            await UpdateCacheAsync(policy, previousTenantId);

            return ToDto(policy);
        }
    }

    [Authorize(OperationRateLimitingManagementPermissions.Policies.Delete)]
    public async virtual Task DeleteAsync(Guid id)
    {
        using (CurrentTenant.Change(null))
        {
            var policy = await PolicyRepository.GetAsync(id);
            var tenantId = policy.TenantId;

            await PolicyRepository.DeleteAsync(id);

            using (CurrentTenant.Change(tenantId))
            {
                using (await StoreCache.SyncSemaphore.LockAsync())
                {
                    await StoreCache.RemovePolicyAsync(id);
                }
            }
        }
    }

    protected virtual async Task UpdateCacheAsync(
        OperationRateLimitingPolicyRecord policy,
        Guid? previousTenantId = null)
    {
        if (previousTenantId != policy.TenantId)
        {
            using (CurrentTenant.Change(previousTenantId))
            {
                using (await StoreCache.SyncSemaphore.LockAsync())
                {
                    await StoreCache.RemovePolicyAsync(policy.Id);
                }
            }
        }

        using (CurrentTenant.Change(policy.TenantId))
        {
            using (await StoreCache.SyncSemaphore.LockAsync())
            {
                await StoreCache.SetPolicyAsync(policy.Id, policy.ToPolicy());
            }
        }
    }

    protected virtual OperationRateLimitingPolicyDto ToDto(
        OperationRateLimitingPolicyRecord policy)
    {
        return new OperationRateLimitingPolicyDto
        {
            Id = policy.Id,
            TenantId = policy.TenantId,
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
