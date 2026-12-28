using LINGYUN.Abp.IP.Location;
using System.Threading.Tasks;

namespace LINGYUN.Abp.IP2LocationIO;

/// <summary>
/// 排在 IP2LocationIO 之后的贡献者, 仅在接口异常时执行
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
