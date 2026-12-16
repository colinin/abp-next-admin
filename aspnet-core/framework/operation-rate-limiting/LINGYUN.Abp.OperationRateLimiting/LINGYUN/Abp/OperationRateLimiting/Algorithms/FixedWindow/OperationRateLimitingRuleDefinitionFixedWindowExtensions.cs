using System;
using Volo.Abp;

namespace LINGYUN.Abp.OperationRateLimiting.Algorithms.FixedWindow;

/// <summary>
/// Controls how a fixed window rule aligns its window boundaries.
/// </summary>
public enum FixedWindowAlignment
{
    /// <summary>
    /// The window starts when the first request is accepted.
    /// </summary>
    FirstRequest = 0,

    /// <summary>
    /// The window is aligned to Unix epoch boundaries.
    /// </summary>
    UnixEpoch = 1
}

/// <summary>
/// Fixed window properties of <see cref="OperationRateLimitingRuleDefinition"/>.
/// </summary>
public static class OperationRateLimitingRuleDefinitionFixedWindowExtensions
{
    private const string AlignmentProperty = "FixedWindow:Alignment";

    public static FixedWindowAlignment GetAlignment(this OperationRateLimitingRuleDefinition definition)
    {
        Check.NotNull(definition, nameof(definition));

        var value = definition.GetPropertyOrNull(AlignmentProperty);
        if (string.IsNullOrWhiteSpace(value))
        {
            return FixedWindowAlignment.FirstRequest;
        }

        if (Enum.TryParse<FixedWindowAlignment>(value, ignoreCase: true, out var alignment) &&
            Enum.IsDefined(typeof(FixedWindowAlignment), alignment))
        {
            return alignment;
        }

        throw new AbpException(
            $"Invalid fixed window alignment '{value}'. Supported values are '{nameof(FixedWindowAlignment.FirstRequest)}' and '{nameof(FixedWindowAlignment.UnixEpoch)}'.");
    }

    public static void SetAlignment(
        this OperationRateLimitingRuleDefinition definition,
        FixedWindowAlignment alignment)
    {
        Check.NotNull(definition, nameof(definition));

        if (!Enum.IsDefined(typeof(FixedWindowAlignment), alignment))
        {
            throw new AbpException($"Invalid fixed window alignment '{alignment}'.");
        }

        definition.WithProperty(AlignmentProperty, alignment.ToString());
    }

    public static void UseFirstRequest(this OperationRateLimitingRuleDefinition definition)
    {
        definition.SetAlignment(FixedWindowAlignment.FirstRequest);
    }

    public static void UseUnixEpoch(this OperationRateLimitingRuleDefinition definition)
    {
        definition.SetAlignment(FixedWindowAlignment.UnixEpoch);
    }

    public static void Validate(this OperationRateLimitingRuleDefinition definition, string policyName)
    {
        try
        {
            definition.GetAlignment();
        }
        catch (AbpException ex)
        {
            throw new AbpException(
                $"Invalid fixed window alignment of a rule in operation rate limiting policy '{policyName}'.",
                ex);
        }
    }
}
