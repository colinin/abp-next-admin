using System;
using System.Collections;

namespace LINGYUN.Abp.Wrapper;

/// <summary>
/// 返回值包装结构
/// </summary>
/// <typeparam name="TResult"></typeparam>
[Serializable]
public class WrapResult<TResult>
{
    /// <summary>
    /// 错误代码
    /// </summary>
    public string Code { get; set; } = default!;
    /// <summary>
    /// 错误提示消息
    /// </summary>
    public string Message { get; set; } = default!;
    /// <summary>
    /// 补充消息
    /// </summary>
    public string? Details { get; set; }
    /// <summary>
    /// Error data.
    /// </summary>
    public IDictionary? ErrorData { get; set; }
    /// <summary>
    /// 返回值
    /// </summary>
    public TResult? Result { get; set; }
    public WrapResult() { }
    public WrapResult(
        string code,
        string message,
        string? details = null,
        IDictionary? errorData = null)
    {
        Code = code;
        Message = message;
        Details = details;
        ErrorData = errorData;
    }

    public WrapResult(
        string code,
        TResult result,
        string message = "OK",
        IDictionary? errorData = null)
    {
        Code = code;
        Result = result;
        Message = message;
        ErrorData = errorData;
    }
}
