using Microsoft.Extensions.Logging;
using System;
using System.Security.Claims;
using System.Security.Principal;
using System.Threading;
using System.Threading.Tasks;
using Volo.Abp.Auditing;
using Volo.Abp.Domain.Services;
using Volo.Abp.Identity;
using Volo.Abp.Security.Claims;

namespace LINGYUN.Abp.Identity.Session;

public class IdentitySessionManager : DomainService, IIdentitySessionManager
{
    protected IDeviceInfoProvider DeviceInfoProvider { get; }
    protected IIdentitySessionCache IdentitySessionCache { get; }
    protected IIdentitySessionStore IdentitySessionStore { get; }
    protected IdentityDynamicClaimsPrincipalContributorCache IdentityDynamicClaimsPrincipalContributorCache { get; }

    public IdentitySessionManager(
        IDeviceInfoProvider deviceInfoProvider,
        IIdentitySessionCache identitySessionCache,
        IIdentitySessionStore identitySessionStore,
        IdentityDynamicClaimsPrincipalContributorCache identityDynamicClaimsPrincipalContributorCache)
    {
        DeviceInfoProvider = deviceInfoProvider;
        IdentitySessionCache = identitySessionCache;
        IdentitySessionStore = identitySessionStore;
        IdentityDynamicClaimsPrincipalContributorCache = identityDynamicClaimsPrincipalContributorCache;
    }

    [DisableAuditing]
    public async virtual Task SaveSessionAsync(
        ClaimsPrincipal claimsPrincipal,
        CancellationToken cancellationToken = default)
    {
        var clientId = claimsPrincipal.FindClientId();

        await SaveSessionAsync(clientId, claimsPrincipal, cancellationToken);
    }

    [DisableAuditing]
    public async virtual Task SaveSessionAsync(
        string? clientId,
        ClaimsPrincipal claimsPrincipal,
        CancellationToken cancellationToken = default)
    {
        if (claimsPrincipal != null)
        {
            var userId = claimsPrincipal.FindUserId();
            var sessionId = claimsPrincipal.FindSessionId();
            if (!userId.HasValue || sessionId.IsNullOrWhiteSpace())
            {
                return;
            }

            var tenantId = claimsPrincipal.FindTenantId();

            using (CurrentTenant.Change(tenantId))
            {
                if (await IdentitySessionStore.ExistAsync(sessionId, cancellationToken))
                {
                    return;
                }
                var deviceInfo = await DeviceInfoProvider.GetDeviceInfoAsync();

                var device = deviceInfo.Device ?? IdentitySessionDevices.OAuth;
                var deviceDesc = deviceInfo.Description;
                var clientIpAddress = deviceInfo.ClientIpAddress;
                var userName = claimsPrincipal.FindFirstValue(AbpClaimTypes.UserName);

                Logger.LogDebug("Save user session for user: {userId}, sessionId: {sessionId}", userId, sessionId);

                await IdentitySessionStore.CreateAsync(
                    sessionId,
                    device,
                    deviceDesc,
                    userId.Value,
                    clientId,
                    clientIpAddress,
                    Clock.Now,
                    Clock.Now,
                    deviceInfo.IpRegion,
                    userName,
                    tenantId,
                    cancellationToken);

                Logger.LogDebug("Remove dynamic claims cache for user: {userId}", userId);

                await IdentityDynamicClaimsPrincipalContributorCache.ClearAsync(userId.Value, tenantId);

                await IdentitySessionCache.RefreshAsync(
                    sessionId,
                    new IdentitySessionCacheItem(
                        device,
                        deviceDesc,
                        userId.Value,
                        sessionId,
                        clientId,
                        clientIpAddress,
                        Clock.Now,
                        Clock.Now,
                        deviceInfo.IpRegion),
                    cancellationToken);
            }
        }
    }

    public async virtual Task RevokeSessionAsync(
        string sessionId,
        CancellationToken cancellationToken = default)
    {
        Logger.LogDebug("Revoke user session for sessionId: {sessionId}", sessionId);
        await IdentitySessionStore.RevokeAsync(sessionId, cancellationToken: cancellationToken);
    }
}
