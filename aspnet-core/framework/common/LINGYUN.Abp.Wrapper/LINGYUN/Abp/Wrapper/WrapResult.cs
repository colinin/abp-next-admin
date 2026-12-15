using System;
using System.Collections;

namespace LINGYUN.Abp.Wrapper;

[Serializable]
public class WrapResult: WrapResult<object>
{
    public WrapResult() { }
    public WrapResult(
        string code,
        string message,
        string? details = null,
        IDictionary? errorData = null)
        : base(code, message, details, errorData)
    {
    }

    public WrapResult(
        string code,
        object result,
        string message = "OK",
        IDictionary? errorData = null)
        : base(code, result, message, errorData)
    {
    }
}
