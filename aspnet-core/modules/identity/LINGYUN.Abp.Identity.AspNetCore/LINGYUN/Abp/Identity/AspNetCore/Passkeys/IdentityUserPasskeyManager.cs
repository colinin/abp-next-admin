using LINGYUN.Abp.Identity.Passkeys;
using LINGYUN.Abp.Identity.Settings;
using Microsoft.AspNetCore.Identity;
using Microsoft.Extensions.Caching.Distributed;
using System;
using System.Security.Cryptography;
using System.Threading.Tasks;
using Volo.Abp;
using Volo.Abp.Caching;
using Volo.Abp.DependencyInjection;
using Volo.Abp.Identity;
using Volo.Abp.Json;
using Volo.Abp.Settings;
using IdentityUser = Volo.Abp.Identity.IdentityUser;

namespace LINGYUN.Abp.Identity.AspNetCore.Passkeys;

public class IdentityUserPasskeyManager : IIdentityUserPasskeyManager, ITransientDependency
{
    protected IJsonSerializer JsonSerializer { get; }
    protected AbpSignInManager SignInManager { get; }
    protected IdentityUserManager UserManager { get; }
    protected ISettingProvider SettingProvider { get; }
    protected IDistributedCache<PasskeyCreationOptionsCacheItem> PasskeyStateCache { get; }

    public IdentityUserPasskeyManager(
        IJsonSerializer jsonSerializer,
        AbpSignInManager signInManager,
        IdentityUserManager userManager,
        ISettingProvider settingProvider,
        IDistributedCache<PasskeyCreationOptionsCacheItem> passkeyStateCache)
    {
        UserManager = userManager;
        SignInManager = signInManager;
        JsonSerializer = jsonSerializer;
        SettingProvider = settingProvider;
        PasskeyStateCache = passkeyStateCache;
    }

    public async virtual Task<PasskeyCreationOptions> GetCreationOptionsAsync(IdentityUser user)
    {
        var state = await SignInManager.MakePasskeyCreationOptionsAsync(
            new PasskeyUserEntity
            {
                Id = user.Id.ToString(),
                Name = user.UserName ?? user.Id.ToString(),
                DisplayName = user.Name ?? user.UserName ?? user.Id.ToString()
            });

        var stateKey = Guid.NewGuid().ToString("N");

        await PasskeyStateCache.SetAsync(
            stateKey,
            new PasskeyCreationOptionsCacheItem(state),
            new DistributedCacheEntryOptions
            {
                AbsoluteExpirationRelativeToNow = TimeSpan.FromMinutes(5)
            });

        return new PasskeyCreationOptions(state, stateKey);
    }

    public async virtual Task RegisterAsync(PasskeyRegistration passkeyRegistration)
    {
        var state = await PasskeyStateCache.GetAsync(passkeyRegistration.State);
        if (state == null)
        {
            throw new BusinessException(IdentityErrorCodes.PasskeyRegistrationStateExpired);
        }

        await PasskeyStateCache.RemoveAsync(passkeyRegistration.State);

        var attestation = await SignInManager.PerformPasskeyAttestationAsync(
            JsonSerializer.Serialize(passkeyRegistration.Credential));

        if (!attestation.Succeeded || attestation.Passkey == null)
        {
            throw new BusinessException(IdentityErrorCodes.PasskeyRegistrationFailed)
                .WithData("Reason", attestation.Failure?.Message ?? string.Empty);
        }

        var user = await UserManager.GetByIdAsync(passkeyRegistration.UserId);
        if (!string.Equals(attestation.UserEntity?.Id, user.Id.ToString(), StringComparison.Ordinal))
        {
            throw new BusinessException(IdentityErrorCodes.PasskeyRegistrationUserMismatch);
        }

        var passkeyName = passkeyRegistration.Name;
        if (passkeyName.IsNullOrWhiteSpace())
        {
            passkeyName = RandomNumberGenerator.GetHexString(10);
        }

        attestation.Passkey.Name = passkeyName;

        (await UserManager.AddOrUpdatePasskeyAsync(user, attestation.Passkey)).CheckErrors();
    }

    public async virtual Task CheckMaxinumPasskeysPerUser(IdentityUser user)
    {
        var maxinumPasskeys = await IdentityUserPasskeySettingHelper.GetMaxinumPasskeysPerUser(SettingProvider);
        if (user.Passkeys.Count >= maxinumPasskeys)
        {
            throw new BusinessException(IdentityErrorCodes.PasskeyLimitExceeded)
                .WithData("MaxinumPasskeysPerUser", maxinumPasskeys);
        }
    }
}
