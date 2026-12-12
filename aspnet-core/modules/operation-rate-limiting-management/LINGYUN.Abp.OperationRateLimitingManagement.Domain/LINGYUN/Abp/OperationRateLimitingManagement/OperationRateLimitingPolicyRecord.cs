using LINGYUN.Abp.OperationRateLimiting;
using System;
using System.Collections.Generic;
using System.Linq;
using Volo.Abp;
using Volo.Abp.Domain.Entities.Auditing;

namespace LINGYUN.Abp.OperationRateLimitingManagement;

/// <summary>
/// Persisted operation rate limiting policy.
/// </summary>
/// <remarks>
/// The entity intentionally does not implement <see cref="Volo.Abp.MultiTenancy.IMultiTenant"/>.
/// The policy is managed in the host database, and the target tenant is stored in
/// <see cref="TenantId"/> and filtered explicitly by the store.
/// </remarks>
public class OperationRateLimitingPolicyRecord : FullAuditedAggregateRoot<Guid>
{
    /// <summary>
    /// Target tenant. <see langword="null"/> means the policy applies to the host.
    /// </summary>
    public Guid? TenantId { get; private set; }

    public string Name { get; private set; } = default!;

    public string? DisplayName { get; private set; }

    public string? ErrorCode { get; private set; }

    public bool IsEnabled { get; private set; }

    public virtual ICollection<OperationRateLimitingRuleRecord> Rules { get; private set; } = new List<OperationRateLimitingRuleRecord>();

    protected OperationRateLimitingPolicyRecord()
    {
    }

    public OperationRateLimitingPolicyRecord(
        Guid id,
        Guid? tenantId,
        string name,
        string? displayName = null,
        string? errorCode = null,
        bool isEnabled = true,
        IEnumerable<OperationRateLimitingRuleDefinition>? rules = null)
        : base(id)
    {
        TenantId = tenantId;

        SetName(name);
        SetDisplayName(displayName);
        SetErrorCode(errorCode);
        SetEnabled(isEnabled);
        SetRules(rules);
    }

    public virtual void Update(
        Guid? tenantId,
        string name,
        string? displayName = null,
        string? errorCode = null,
        bool isEnabled = true,
        IEnumerable<OperationRateLimitingRuleDefinition>? rules = null)
    {
        TenantId = tenantId;

        SetName(name);
        SetDisplayName(displayName);
        SetErrorCode(errorCode);
        SetEnabled(isEnabled);
        SetRules(rules);
    }

    public virtual void SetName(string name)
    {
        Name = Check.NotNullOrWhiteSpace(
            name,
            nameof(name),
            OperationRateLimitingPolicyConsts.MaxNameLength);
    }

    public virtual void SetDisplayName(string? displayName)
    {
        DisplayName = Check.Length(
            displayName,
            nameof(displayName),
            OperationRateLimitingPolicyConsts.MaxDisplayNameLength);
    }

    public virtual void SetErrorCode(string? errorCode)
    {
        ErrorCode = Check.Length(
            errorCode,
            nameof(errorCode),
            OperationRateLimitingPolicyConsts.MaxErrorCodeLength);
    }

    public virtual void SetEnabled(bool isEnabled)
    {
        IsEnabled = isEnabled;
    }

    public virtual void SetRules(IEnumerable<OperationRateLimitingRuleDefinition>? rules)
    {
        Rules.Clear();

        if (rules == null)
        {
            return;
        }

        foreach (var rule in rules)
        {
            Rules.Add(
                new OperationRateLimitingRuleRecord(
                    Guid.NewGuid(),
                    Id,
                    rule));
        }
    }

    public virtual OperationRateLimitingPolicy ToPolicy()
    {
        return new OperationRateLimitingPolicy(Name)
        {
            DisplayName = DisplayName,
            ErrorCode = ErrorCode,
            IsEnabled = IsEnabled,
            Rules = Rules.Select(rule => rule.ToDefinition()).ToList()
        };
    }
}
