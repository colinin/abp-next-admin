using LINGYUN.Abp.IP.Location;
using System.Threading.Tasks;

namespace LINGYUN.Abp.IP2Location;

/// <summary>
/// 排在 IP2Location 之后的贡献者, 仅在离线库未加载或读取异常时执行
/// </summary>
public class NextIPLocationResolveContributor : IPLocationResolveContributorBase
{
    public override string Name => "Next";

    public override Task ResolveAsync(IIPLocationResolveContext context)
    {
        context.Location = CreateIPLocation(context, "next");
        return Task.CompletedTask;
    }
}
