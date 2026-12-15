using LINGYUN.Abp.OperationRateLimiting;
using System;
using System.Collections.Generic;
using Volo.Abp;
using Volo.Abp.Domain.Entities;

namespace LINGYUN.Abp.OperationRateLimitingManagement;

/// <summary>
/// A rule that belongs to an <see cref="OperationRateLimitingPolicyRecord"/>.
/// </summary>
public class OperationRateLimitingRuleRecord : Entity<Guid>
{
    public Guid PolicyId { get; private set; }

    public string Name { get; private set; } = default!;

    public string Algorithm { get; private set; } = default!;

    public TimeSpan Duration { get; private set; }

    public int MaxCount { get; private set; } = 1;

    public OperationRateLimitingPartitionType PartitionType { get; private set; }

    public string? PartitionResolverName { get; private set; }

    public bool IsMultiTenancyEnabled { get; private set; }

    public string? ErrorCode { get; private set; }

    public Dictionary<string, string> Properties { get; private set; } = new();

    protected OperationRateLimitingRuleRecord()
    {
    }

    public OperationRateLimitingRuleRecord(
        Guid id,
        Guid policyId,
        OperationRateLimitingRuleDefinition definition)
        : base(id)
    {
        PolicyId = policyId;

        SetFromDefinition(definition);
    }

    public virtual void SetFromDefinition(OperationRateLimitingRuleDefinition definition)
    {
        Check.NotNull(definition, nameof(definition));

        Name = Check.Length(
            definition.Name,
            nameof(definition.Name),
            OperationRateLimitingPolicyConsts.MaxRuleNameLength) ?? string.Empty;
        Algorithm = Check.NotNullOrWhiteSpace(
            definition.Algorithm,
            nameof(definition.Algorithm),
            OperationRateLimitingPolicyConsts.MaxAlgorithmLength);
        Duration = definition.Duration;
        MaxCount = definition.MaxCount;
        PartitionType = definition.PartitionType;
        PartitionResolverName = Check.Length(
            definition.PartitionResolverName,
            nameof(definition.PartitionResolverName),
            OperationRateLimitingPolicyConsts.MaxPartitionResolverNameLength);
        IsMultiTenancyEnabled = definition.IsMultiTenancyEnabled;
        ErrorCode = Check.Length(
            definition.ErrorCode,
            nameof(definition.ErrorCode),
            OperationRateLimitingPolicyConsts.MaxErrorCodeLength);
        Properties = new Dictionary<string, string>(
            definition.Properties,
            StringComparer.Ordinal);
    }

    public virtual OperationRateLimitingRuleDefinition ToDefinition()
    {
        return new OperationRateLimitingRuleDefinition(Name, PartitionType)
        {
            Algorithm = Algorithm,
            Duration = Duration,
            MaxCount = MaxCount,
            PartitionResolverName = PartitionResolverName,
            IsMultiTenancyEnabled = IsMultiTenancyEnabled,
            ErrorCode = ErrorCode,
            Properties = new Dictionary<string, string>(Properties, StringComparer.Ordinal)
        };
    }

    public virtual bool HasSameData(OperationRateLimitingRuleDefinition definition)
    {
        Check.NotNull(definition, nameof(definition));

        return string.Equals(Name, definition.Name ?? string.Empty, StringComparison.Ordinal) &&
               string.Equals(Algorithm, definition.Algorithm, StringComparison.Ordinal) &&
               Duration == definition.Duration &&
               MaxCount == definition.MaxCount &&
               PartitionType == definition.PartitionType &&
               string.Equals(PartitionResolverName, definition.PartitionResolverName, StringComparison.Ordinal) &&
               IsMultiTenancyEnabled == definition.IsMultiTenancyEnabled &&
               string.Equals(ErrorCode, definition.ErrorCode, StringComparison.Ordinal) &&
               HasSameProperties(definition.Properties);
    }

    public virtual void Patch(OperationRateLimitingRuleDefinition definition)
    {
        Check.NotNull(definition, nameof(definition));

        var name = Check.Length(
            definition.Name,
            nameof(definition.Name),
            OperationRateLimitingPolicyConsts.MaxRuleNameLength) ?? string.Empty;

        if (!string.Equals(Name, name, StringComparison.Ordinal))
        {
            Name = name;
        }

        var algorithm = Check.NotNullOrWhiteSpace(
            definition.Algorithm,
            nameof(definition.Algorithm),
            OperationRateLimitingPolicyConsts.MaxAlgorithmLength);

        if (!string.Equals(Algorithm, algorithm, StringComparison.Ordinal))
        {
            Algorithm = algorithm;
        }

        if (Duration != definition.Duration)
        {
            Duration = definition.Duration;
        }

        if (MaxCount != definition.MaxCount)
        {
            MaxCount = definition.MaxCount;
        }

        if (PartitionType != definition.PartitionType)
        {
            PartitionType = definition.PartitionType;
        }

        var partitionResolverName = Check.Length(
            definition.PartitionResolverName,
            nameof(definition.PartitionResolverName),
            OperationRateLimitingPolicyConsts.MaxPartitionResolverNameLength);

        if (!string.Equals(PartitionResolverName, partitionResolverName, StringComparison.Ordinal))
        {
            PartitionResolverName = partitionResolverName;
        }

        if (IsMultiTenancyEnabled != definition.IsMultiTenancyEnabled)
        {
            IsMultiTenancyEnabled = definition.IsMultiTenancyEnabled;
        }

        var errorCode = Check.Length(
            definition.ErrorCode,
            nameof(definition.ErrorCode),
            OperationRateLimitingPolicyConsts.MaxErrorCodeLength);

        if (!string.Equals(ErrorCode, errorCode, StringComparison.Ordinal))
        {
            ErrorCode = errorCode;
        }

        if (!HasSameProperties(definition.Properties))
        {
            Properties = new Dictionary<string, string>(
                definition.Properties,
                StringComparer.Ordinal);
        }
    }

    protected virtual bool HasSameProperties(Dictionary<string, string> properties)
    {
        if (Properties.Count != properties.Count)
        {
            return false;
        }

        foreach (var property in properties)
        {
            if (!Properties.TryGetValue(property.Key, out var value) ||
                !string.Equals(value, property.Value, StringComparison.Ordinal))
            {
                return false;
            }
        }

        return true;
    }
}
