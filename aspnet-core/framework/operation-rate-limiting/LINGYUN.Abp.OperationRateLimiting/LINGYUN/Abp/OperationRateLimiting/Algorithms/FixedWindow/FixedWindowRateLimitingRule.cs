using System;
using System.Threading.Tasks;

namespace LINGYUN.Abp.OperationRateLimiting.Algorithms.FixedWindow;

/// <summary>
/// Fixed window algorithm: allows the configured maximum count of requests per fixed time window.
/// </summary>
public class FixedWindowRateLimitingRule : OperationRateLimitingRuleBase
{
    public FixedWindowRateLimitingRule(IOperationRateLimitingStateAccessor stateAccessor)
        : base(stateAccessor)
    {
    }

    public override async Task<OperationRateLimitingStoreResult> ExecuteAsync(
        OperationRateLimitingRuleContext context)
    {
        var maxCount = context.Rule.MaxCount;
        var nowMs = context.Now.ToUnixTimeMilliseconds();
        var windowMs = Math.Max(1L, (long)context.Rule.Duration.TotalMilliseconds);
        var alignment = context.Rule.GetAlignment();
        var useUnixEpoch = alignment == FixedWindowAlignment.UnixEpoch;

        if (!context.Consume)
        {
            var state = await StateAccessor.GetStateAsync<FixedWindowRateLimitingState>(
                context.Key,
                context.CancellationToken);
            var count = 0;
            var retryAfter = TimeSpan.FromMilliseconds(windowMs);

            if (useUnixEpoch)
            {
                var windowStartMs = nowMs - nowMs % windowMs;
                if (state != null && state.WindowStartUnixMs == windowStartMs)
                {
                    count = (int)state.Count;
                }

                retryAfter = TimeSpan.FromMilliseconds(
                    Math.Max(1, windowStartMs + windowMs - nowMs));
            }
            else if (state != null && nowMs < state.WindowStartUnixMs + windowMs)
            {
                count = (int)state.Count;
                retryAfter = TimeSpan.FromMilliseconds(
                    Math.Max(1, state.WindowStartUnixMs + windowMs - nowMs));
            }

            return count < maxCount
                ? OperationRateLimitingStoreResult.Allow(maxCount, count, retryAfter, context.Rule.Duration)
                : OperationRateLimitingStoreResult.Deny(maxCount, count, retryAfter, context.Rule.Duration);
        }

        var allowed = false;
        var retryAfterResult = TimeSpan.FromMilliseconds(windowMs);

        var updated = await StateAccessor.UpdateStateAsync(
            context.Key,
            (FixedWindowRateLimitingState? current) =>
            {
                long windowStartMs;

                if (useUnixEpoch)
                {
                    windowStartMs = nowMs - nowMs % windowMs;
                }
                else
                {
                    windowStartMs = current != null &&
                                    nowMs < current.WindowStartUnixMs + windowMs
                        ? current.WindowStartUnixMs
                        : nowMs;
                }

                if (current == null || current.WindowStartUnixMs != windowStartMs)
                {
                    current = new FixedWindowRateLimitingState { WindowStartUnixMs = windowStartMs };
                }

                allowed = current.Count < maxCount;
                if (allowed)
                {
                    current.Count++;
                }

                retryAfterResult = TimeSpan.FromMilliseconds(
                    Math.Max(1, windowStartMs + windowMs - nowMs));

                return current;
            },
            TimeSpan.FromMilliseconds(windowMs * 2),
            context.CancellationToken);

        var currentCount = (int)(updated?.Count ?? 0);

        return allowed
            ? OperationRateLimitingStoreResult.Allow(maxCount, currentCount, retryAfterResult, context.Rule.Duration)
            : OperationRateLimitingStoreResult.Deny(maxCount, currentCount, retryAfterResult, context.Rule.Duration);
    }
}
