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
/// Policies are managed in the host database and are shared by the host and all tenants.
/// The entity intentionally does not implement <see cref="Volo.Abp.MultiTenancy.IMultiTenant"/>.
/// </remarks>
public class OperationRateLimitingPolicyRecord : FullAuditedAggregateRoot<Guid>
{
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
        string name,
        string? displayName = null,
        string? errorCode = null,
        bool isEnabled = true,
        IEnumerable<OperationRateLimitingRuleDefinition>? rules = null)
        : base(id)
    {
        SetName(name);
        SetDisplayName(displayName);
        SetErrorCode(errorCode);
        SetEnabled(isEnabled);
        SetRules(rules);
    }

    public virtual void Update(
        string name,
        string? displayName = null,
        string? errorCode = null,
        bool isEnabled = true,
        IEnumerable<OperationRateLimitingRuleDefinition>? rules = null)
    {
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
        var definitions = rules?.ToList() ?? new List<OperationRateLimitingRuleDefinition>();
        var unmatchedRules = Rules.ToList();

        foreach (var definition in definitions)
        {
            var existingRule = FindRuleForPatch(unmatchedRules, definition);
            if (existingRule != null)
            {
                existingRule.Patch(definition);
                unmatchedRules.Remove(existingRule);
            }
            else
            {
                Rules.Add(
                    new OperationRateLimitingRuleRecord(
                        Guid.NewGuid(),
                        Id,
                        definition));
            }
        }

        foreach (var rule in unmatchedRules)
        {
            Rules.Remove(rule);
        }
    }

    protected virtual OperationRateLimitingRuleRecord? FindRuleForPatch(
        List<OperationRateLimitingRuleRecord> rules,
        OperationRateLimitingRuleDefinition definition)
    {
        if (!string.IsNullOrWhiteSpace(definition.Name))
        {
            return rules.FirstOrDefault(rule =>
                string.Equals(rule.Name, definition.Name, StringComparison.Ordinal));
        }

        return rules.FirstOrDefault(rule => string.IsNullOrWhiteSpace(rule.Name));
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
