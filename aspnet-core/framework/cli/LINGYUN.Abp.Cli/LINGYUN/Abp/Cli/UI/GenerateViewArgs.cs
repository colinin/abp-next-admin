using System;
using System.Collections.Generic;
using Volo.Abp.Cli.ServiceProxying;

namespace LINGYUN.Abp.Cli.UI;

public class GenerateViewArgs
{
    public GenerateViewArgs(
        string module,
        string url,
        string output,
        ServiceType? serviceType = null,
        Dictionary<string, string> extraProperties = null)
    {
        Module = module;
        Url = url;
        Output = output;
        ServiceType = serviceType;
        ExtraProperties = extraProperties ?? new Dictionary<string, string>(StringComparer.InvariantCultureIgnoreCase);
    }

    public string Module { get; }

    public string Output { get; }

    public string Url { get; }

    public ServiceType? ServiceType { get; }

    /// <summary>
    /// 扩展参数, 不同的视图生成器可以按需读取自己的参数
    /// </summary>
    public Dictionary<string, string> ExtraProperties { get; }
}
