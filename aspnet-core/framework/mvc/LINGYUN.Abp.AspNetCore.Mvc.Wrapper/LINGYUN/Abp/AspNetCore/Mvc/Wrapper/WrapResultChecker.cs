using LINGYUN.Abp.Wrapper;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc.Abstractions;
using Microsoft.AspNetCore.Mvc.Controllers;
using Microsoft.AspNetCore.Mvc.Filters;
using Microsoft.Extensions.Options;
using System;
using System.Collections.Generic;
using System.Linq;
using Volo.Abp.DependencyInjection;
using Volo.Abp.Threading;

namespace LINGYUN.Abp.AspNetCore.Mvc.Wrapper;

public class WrapResultChecker : IWrapResultChecker, ISingletonDependency
{
    protected AbpWrapperOptions Options { get; }

    public WrapResultChecker(IOptionsMonitor<AbpWrapperOptions> optionsMonitor)
    {
        Options = optionsMonitor.CurrentValue;
    }

    public virtual bool WrapOnAction(ActionDescriptor actionDescriptor)
    {
        if (!Options.IsEnabled)
        {
            return false;
        }

        return CheckForActionDescriptor(actionDescriptor);
    }

    public bool WrapOnException(ExceptionContext context)
    {
        // 异常响应始终包装为 Wrapper 格式, 不受 IgnoreReturnTypes(如文件流)影响
        if (!CheckForBase(context, checkReturnType: false))
        {
            return false;
        }

        return CheckForException(context.Exception);
    }

    public bool WrapOnException(PageHandlerExecutedContext context)
    {
        if (!CheckForBase(context, checkReturnType: false))
        {
            return false;
        }

        return CheckForException(context.Exception!);
    }

    public bool WrapOnExecution(FilterContext context)
    {
        return CheckForBase(context);
    }

    protected virtual bool CheckForBase(FilterContext context, bool checkReturnType = true)
    {
        if (!Options.IsEnabled)
        {
            return false;
        }

        // 用户传递不包装
        if (context.HttpContext.Request.Headers.ContainsKey(AbpHttpWrapConsts.AbpDontWrapResult))
        {
            return false;
        }

        // 用户传递需要包装
        if (context.HttpContext.Request.Headers.ContainsKey(AbpHttpWrapConsts.AbpWrapResult))
        {
            return true;
        }

        if (!CheckForUrl(context))
        {
            return false;
        }

        return CheckForActionDescriptor(context.ActionDescriptor, checkReturnType);
    }

    protected virtual bool CheckForActionDescriptor(
        ActionDescriptor descriptor,
        bool checkReturnType = true)
    {
        if (descriptor is ControllerActionDescriptor controllerActionDescriptor)
        {
            // SSE 动作需要进入 ObjectActionResultWrapper 转换为 AbpSseResult,
            // 但其返回类型不是 ObjectResult, 需要绕过 HasObjectResult 检查
            var isSseReturnType = IsSseReturnType(controllerActionDescriptor.MethodInfo.ReturnType);

            if (checkReturnType && !isSseReturnType && !descriptor.HasObjectResult())
            {
                return false;
            }

            if (!CheckForNamespace(controllerActionDescriptor))
            {
                return false;
            }

            if (!CheckForController(controllerActionDescriptor))
            {
                return false;
            }

            if (!CheckForInterfaces(controllerActionDescriptor))
            {
                return false;
            }

            if (!CheckForMethod(controllerActionDescriptor))
            {
                return false;
            }

            if (checkReturnType && !CheckForReturnType(controllerActionDescriptor))
            {
                return false;
            }

            return true;
        }

        return false;
    }

    protected virtual bool CheckForUrl(FilterContext context)
    {
        if (!Options.IgnorePrefixUrls.Any())
        {
            return true;
        }
        var url = BuildUrl(context.HttpContext);
        return !Options.IgnorePrefixUrls.Any(urlPrefix => url.StartsWith(urlPrefix));
    }

    protected virtual bool CheckForController(ControllerActionDescriptor controllerActionDescriptor)
    {
        if (controllerActionDescriptor.ControllerTypeInfo.IsDefined(typeof(IgnoreWrapResultAttribute), true))
        {
            return false;
        }

        return !Options.IgnoreControllers.Any(controller =>
            controller.IsAssignableFrom(controllerActionDescriptor.ControllerTypeInfo));
    }

    protected virtual bool CheckForMethod(ControllerActionDescriptor controllerActionDescriptor)
    {
        return !controllerActionDescriptor.MethodInfo.IsDefined(typeof(IgnoreWrapResultAttribute), true);
    }

    protected virtual bool CheckForNamespace(ControllerActionDescriptor controllerActionDescriptor)
    {
        if (string.IsNullOrWhiteSpace(controllerActionDescriptor.ControllerTypeInfo.Namespace))
        {
            return true;
        }

        return !Options.IgnoreNamespaces.Any(nsp =>
            controllerActionDescriptor.ControllerTypeInfo.Namespace.StartsWith(nsp));
    }

    protected virtual bool CheckForInterfaces(ControllerActionDescriptor controllerActionDescriptor)
    {
        return !Options.IgnoredInterfaces.Any(type =>
            type.IsAssignableFrom(controllerActionDescriptor.ControllerTypeInfo));
    }

    protected virtual bool CheckForReturnType(ControllerActionDescriptor controllerActionDescriptor)
    {
        var returnType = AsyncHelper.UnwrapTask(controllerActionDescriptor.MethodInfo.ReturnType);

        if (returnType.IsDefined(typeof(IgnoreWrapResultAttribute), true))
        {
            return false;
        }

        return !Options.IgnoreReturnTypes.Any(type => returnType.IsAssignableFrom(type));
    }

    protected virtual bool IsSseReturnType(Type returnType)
    {
        var type = AsyncHelper.UnwrapTask(returnType);

        return typeof(IAsyncEnumerable<string>).IsAssignableFrom(type);
    }

    protected virtual bool CheckForException(Exception exception)
    {
        return !Options.IgnoreExceptions.Any(ex => ex.IsAssignableFrom(exception.GetType()));
    }

    protected virtual string BuildUrl(HttpContext httpContext)
    {
        //TODO: Add options to include/exclude query, schema and host

        var uriBuilder = new UriBuilder();

        uriBuilder.Scheme = httpContext.Request.Scheme;
        uriBuilder.Host = httpContext.Request.Host.Host;
        uriBuilder.Path = httpContext.Request.Path.ToString();
        uriBuilder.Query = httpContext.Request.QueryString.ToString();

        return uriBuilder.Uri.AbsolutePath;
    }
}
