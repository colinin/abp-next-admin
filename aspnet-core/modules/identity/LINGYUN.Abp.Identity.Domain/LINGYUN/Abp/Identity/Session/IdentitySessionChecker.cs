using Microsoft.Extensions.Options;
using System.Threading.Tasks;
using Volo.Abp.DependencyInjection;
using Volo.Abp.EventBus.Distributed;
using Volo.Abp.MultiTenancy;
using Volo.Abp.Security.Claims;
using Volo.Abp.Timing;

namespace LINGYUN.Abp.Identity.Session;

[Dependency(ReplaceServices = true)]
[ExposeServices(
    typeof(Volo.Abp.Identity.IIdentitySessionChecker),
    typeof(DefaultIdentitySessionChecker),
    typeof(IIdentitySessionChecker))]
public class IdentitySessionChecker : DefaultIdentitySessionChecker, Volo.Abp.Identity.IIdentitySessionChecker
{
    public IdentitySessionChecker(
        IClock clock,
        ICurrentTenant currentTenant, 
        IDeviceInfoProvider deviceInfoProvider,
        IDistributedEventBus distributedEventBus, 
        IIdentitySessionCache identitySessionCache,
        IOptions<IdentitySessionCheckOptions> sessionCheckOptions,
        IOptions<AbpClaimsPrincipalFactoryOptions> claimsPrincipalFactoryOptions) 
        : base(
            clock, 
            currentTenant, 
            deviceInfoProvider,
            distributedEventBus, 
            identitySessionCache, 
            sessionCheckOptions,
            claimsPrincipalFactoryOptions)
    {
    }

    public async virtual Task<bool> IsValidAsync(string sessionId)
    {
        return await ValidateSessionAsync(sessionId, null);
    }
}
