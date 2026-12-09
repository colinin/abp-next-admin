using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Options;
using Microsoft.Net.Http.Headers;
using System;
using System.Collections.Generic;
using System.Threading.Tasks;
using Volo.Abp.AspNetCore.ExceptionHandling;
using Volo.Abp.ExceptionHandling;

namespace LINGYUN.Abp.AspNetCore.Mvc.Wrapper;

/// <summary>
/// 标准 SSE 响应结果
/// </summary>
public class AbpSseResult : IActionResult
{
    private readonly IAsyncEnumerable<string> _messages;

    public AbpSseResult(IAsyncEnumerable<string> messages)
    {
        _messages = messages;
    }

    public async Task ExecuteResultAsync(ActionContext context)
    {
        var httpContext = context.HttpContext;
        var response = httpContext.Response;

        ApplySecurityHeaders(response);

        try
        {
            await response.StartAsync(httpContext.RequestAborted);

            // 立即发送 SSE 注释, 确保代理/浏览器尽早建立流式响应
            await response.WriteAsync(": connected\n\n");
            await response.Body.FlushAsync();

            await foreach (var message in _messages.WithCancellation(httpContext.RequestAborted))
            {
                await WriteEventAsync(response, "message", message);
            }

            await WriteEventAsync(response, "complete", "done");
        }
        catch (OperationCanceledException)
        {
            // 客户端已断开
        }
        catch (Exception ex)
        {
            try
            {
                var errorMessage = GetErrorMessage(httpContext, ex);
                await WriteEventAsync(response, "error", errorMessage);
                await WriteEventAsync(response, "complete", "error");
            }
            catch
            {
                // 客户端已断开
            }
        }
        finally
        {
            try
            {
                await response.CompleteAsync();
            }
            catch
            {
                // 客户端已断开
            }
        }
    }

    private static void ApplySecurityHeaders(HttpResponse response)
    {
        response.ContentType = "text/event-stream";

        // 禁止缓存
        response.Headers[HeaderNames.CacheControl] = "no-cache, no-store, must-revalidate";
        response.Headers[HeaderNames.Pragma] = "no-cache";
        response.Headers[HeaderNames.Expires] = "0";

        // 禁止 MIME 类型嗅探
        response.Headers[HeaderNames.XContentTypeOptions] = "nosniff";
        // 禁止被 iframe 嵌入
        response.Headers[HeaderNames.XFrameOptions] = "DENY";
        // 不发送来源信息
        response.Headers["Referrer-Policy"] = "no-referrer";
        // SSE 响应不允许加载任何外部资源
        response.Headers[HeaderNames.ContentSecurityPolicy] =
            "default-src 'none'; frame-ancestors 'none'";
        // 禁止 Nginx 等反向代理缓冲 SSE
        response.Headers["X-Accel-Buffering"] = "no";
    }

    private static string GetErrorMessage(HttpContext httpContext, Exception exception)
    {
        var converter = httpContext.RequestServices
            .GetService<IExceptionToErrorInfoConverter>();
        if (converter == null)
        {
            return exception.Message;
        }

        var exceptionHandlingOptions = httpContext.RequestServices
            .GetRequiredService<IOptions<AbpExceptionHandlingOptions>>()
            .Value;

        var errorInfo = converter.Convert(exception, options =>
        {
            options.SendExceptionsDetailsToClients = exceptionHandlingOptions.SendExceptionsDetailsToClients;
            options.SendStackTraceToClients = exceptionHandlingOptions.SendStackTraceToClients;
        });

        return errorInfo.Message.IsNullOrWhiteSpace()
            ? exception.Message
            : errorInfo.Message;
    }

    private static async Task WriteEventAsync(
        HttpResponse response,
        string eventName,
        string message)
    {
        // SSE 支持多行 data, 每行单独加 data: 前缀, 由客户端按 \n 拼接
        var normalized = message
            .Replace("\r\n", "\n")
            .Replace('\r', '\n');

        await response.WriteAsync($"event: {eventName}\n");

        foreach (var line in normalized.Split('\n'))
        {
            await response.WriteAsync($"data: {line}\n");
        }

        await response.WriteAsync("\n");
        await response.Body.FlushAsync();
    }
}
