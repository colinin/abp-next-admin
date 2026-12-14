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
            if (rateLimitingException.Status.RetryAfter.HasValue)
            {
                // 当前窗口重置时间(秒)
                var retryAfter = ((int)Math.Ceiling(rateLimitingException.Status.RetryAfter.Value.TotalSeconds)).ToString();
                context.WithHeader("Retry-After", retryAfter);
                context.WithHeader("RateLimit-Reset", retryAfter);
            }
            // 当前时间窗口内允许的最大请求数
            context.WithHeader("RateLimit-Limit", rateLimitingException.Status.MaxCount.ToString());
            // 当前窗口内剩余的可用请求数
            context.WithHeader("RateLimit-Remaining", rateLimitingException.Status.RemainingCount.ToString());
        }

        base.Wrap(context);
    }
}
