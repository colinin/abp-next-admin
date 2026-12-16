using LINGYUN.Abp.OperationRateLimiting;
using LINGYUN.Abp.Wrapper;
using System;

namespace LINGYUN.Abp.AspNetCore.Wrapper;

public class AbpOperationRateLimitingExceptionWrapHandler : DefaultExceptionWrapHandler
{
    public override void Wrap(ExceptionWrapContext context)
    {
        if (context.Exception is AbpOperationRateLimitingException rateLimitingException)
        {
            // https://learn.microsoft.com/en-us/microsoft-cloud/dev/dev-proxy/concepts/retry-after-header
            if (rateLimitingException.Status.RetryAfter.HasValue)
            {
                // 当前窗口重置时间(秒)
                var retryAfter = ((int)Math.Ceiling(rateLimitingException.Status.RetryAfter.Value.TotalSeconds)).ToString();
                context.WithHeader("Retry-After", retryAfter);
                context.WithHeader("X-RateLimit-Reset", retryAfter);
            }
            // https://datatracker.ietf.org/doc/draft-ietf-httpapi-ratelimit-headers/
            // 当前时间窗口内允许的最大请求数
            context.WithHeader("X-RateLimit-Limit", rateLimitingException.Status.MaxCount.ToString());
            // 当前窗口内剩余的可用请求数
            context.WithHeader("X-RateLimit-Remaining", rateLimitingException.Status.RemainingCount.ToString());
        }

        base.Wrap(context);
    }
}
