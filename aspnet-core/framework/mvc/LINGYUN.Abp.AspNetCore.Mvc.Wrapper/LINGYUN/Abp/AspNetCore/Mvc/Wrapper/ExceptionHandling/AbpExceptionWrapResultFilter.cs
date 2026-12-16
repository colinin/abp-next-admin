using LINGYUN.Abp.AspNetCore.Wrapper;
using LINGYUN.Abp.OperationRateLimiting;
using LINGYUN.Abp.Wrapper;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Mvc.Filters;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Options;
using System;
using System.Collections.Generic;
using System.Threading.Tasks;
using Volo.Abp.AspNetCore.ExceptionHandling;
using Volo.Abp.AspNetCore.Mvc;
using Volo.Abp.AspNetCore.Mvc.ExceptionHandling;
using Volo.Abp.Authorization;
using Volo.Abp.DependencyInjection;
using Volo.Abp.ExceptionHandling;

namespace LINGYUN.Abp.AspNetCore.Mvc.Wrapper.ExceptionHandling;

#pragma warning disable CS8625

[Dependency(ReplaceServices = true)]
[ExposeServices(typeof(AbpExceptionFilter))]
public class AbpExceptionWrapResultFilter : AbpExceptionFilter, ITransientDependency
{
    protected async override Task HandleAndWrapException(ExceptionContext context)
    {
        var wrapResultChecker = context.GetRequiredService<IWrapResultChecker>();

        if (!wrapResultChecker.WrapOnException(context))
        {
            // 额外处理一下 RFC 6585 Too Many Requests
            if (!context.HttpContext.Response.HasStarted &&
                context.Exception is AbpOperationRateLimitingException rateLimitingException)
            {
                if (rateLimitingException.Status.RetryAfter.HasValue)
                {
                    // 当前窗口重置时间(秒)
                    var retryAfter = ((int)Math.Ceiling(rateLimitingException.Status.RetryAfter.Value.TotalSeconds)).ToString();
                    context.HttpContext.Response.Headers.Append("Retry-After", retryAfter);
                    context.HttpContext.Response.Headers.Append("X-RateLimit-Reset", retryAfter);
                }
                // 当前时间窗口内允许的最大请求数
                context.HttpContext.Response.Headers.Append("X-RateLimit-Limit", rateLimitingException.Status.MaxCount.ToString());
                // 当前窗口内剩余的可用请求数
                context.HttpContext.Response.Headers.Append("X-RateLimit-Remaining", rateLimitingException.Status.RemainingCount.ToString());
            }
            await base.HandleAndWrapException(context);
            return;
        }

        LogException(context, out var remoteServiceErrorInfo);

        await context.GetRequiredService<IExceptionNotifier>().NotifyAsync(new ExceptionNotificationContext(context.Exception));

        var isAuthenticated = context.HttpContext.User?.Identity?.IsAuthenticated ?? false;
        var wrapOptions = context.GetRequiredService<IOptions<AbpWrapperOptions>>().Value;

        if (context.Exception is AbpAuthorizationException)
        {
            if (!wrapOptions.IsWrapUnauthorizedEnabled)
            {
                await context.HttpContext.RequestServices.GetRequiredService<IAbpAuthorizationExceptionHandler>()
                        .HandleAsync(context.Exception.As<AbpAuthorizationException>(), context.HttpContext);
                context.Exception = null;

                return;
            }

            if (isAuthenticated)
            {
                await context.HttpContext.RequestServices.GetRequiredService<IAbpAuthorizationExceptionHandler>()
                        .HandleAsync(context.Exception.As<AbpAuthorizationException>(), context.HttpContext);

                context.Exception = null;

                return;
            }
        }

        var httpResponseWrapper = context.GetRequiredService<IHttpResponseWrapper>();
        var statusCodFinder = context.GetRequiredService<IHttpExceptionStatusCodeFinder>();
        var exceptionWrapHandler = context.GetRequiredService<IExceptionWrapHandlerFactory>();

        var exceptionWrapContext = new ExceptionWrapContext(
            context.Exception,
            remoteServiceErrorInfo,
            context.HttpContext.RequestServices,
            statusCodFinder.GetStatusCode(context.HttpContext, context.Exception));
        exceptionWrapHandler.CreateFor(exceptionWrapContext).Wrap(exceptionWrapContext);

        var wrapperHeaders = new Dictionary<string, string>(exceptionWrapContext.Headers)
        {
            { AbpHttpWrapConsts.AbpWrapResult, "true" }
        };

        var responseWrapperContext = new HttpResponseWrapperContext(
            context.HttpContext,
            (int)wrapOptions.HttpStatusCode,
            wrapperHeaders);

        httpResponseWrapper.Wrap(responseWrapperContext);

        context.Result = new ObjectResult(new WrapResult(
            exceptionWrapContext.ErrorInfo.Code!,
            exceptionWrapContext.ErrorInfo.Message!,
            exceptionWrapContext.ErrorInfo.Details,
            exceptionWrapContext.ErrorInfo.Data));

        context.Exception = null; //Handled!
    }
}
#pragma warning restore CS8625
