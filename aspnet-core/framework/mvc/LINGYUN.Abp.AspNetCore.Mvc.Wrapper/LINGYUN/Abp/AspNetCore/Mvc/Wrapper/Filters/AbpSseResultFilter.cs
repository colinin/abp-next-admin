using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Mvc.Filters;
using System.Collections.Generic;
using System.Threading.Tasks;
using Volo.Abp.DependencyInjection;

namespace LINGYUN.Abp.AspNetCore.Mvc.Wrapper.Filters;

/// <summary>
/// 将返回 <see cref="IAsyncEnumerable{T}"/> 的控制器动作转换为 SSE 响应
/// </summary>
public class AbpSseResultFilter : IAsyncAlwaysRunResultFilter, ITransientDependency
{
    public async Task OnResultExecutionAsync(
        ResultExecutingContext context,
        ResultExecutionDelegate next)
    {
        if (context.Result is ObjectResult { Value: IAsyncEnumerable<string> messages })
        {
            context.Result = new AbpSseResult(messages);
        }

        await next();
    }
}
