using LINGYUN.Abp.Identity.Passkeys;
using LINGYUN.Abp.Identity.Settings;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Identity;
using System;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using Volo.Abp;
using Volo.Abp.Application.Dtos;
using Volo.Abp.Domain.Entities;
using Volo.Abp.Identity;
using Volo.Abp.Users;

namespace LINGYUN.Abp.Account;

[Authorize]
public class IdentityUserPasskeyAppService : AccountApplicationServiceBase, IIdentityUserPasskeyAppService
{
    protected IIdentityUserPasskeyManager UserPasskeyManager => LazyServiceProvider.LazyGetRequiredService<IIdentityUserPasskeyManager>();

    public async virtual Task<PasskeyCreationOptionsDto> GetCreationOptionsAsync()
    {
        await CheckPasskeySupported();

        var user = await GetCurrentUserAsync();

        await UserPasskeyManager.CheckMaxinumPasskeysPerUser(user);

        var options = await UserPasskeyManager.GetCreationOptionsAsync(user);

        return new PasskeyCreationOptionsDto
        {
            OptionsJson = options.Payload,
            State = options.State,
        };
    }

    public async virtual Task RegisterAsync(PasskeyRegistrationInput input)
    {
        await CheckPasskeySupported();

        var user = await GetCurrentUserAsync();
        await UserPasskeyManager.CheckMaxinumPasskeysPerUser(user);

        await UserPasskeyManager.RegisterAsync(
            new PasskeyRegistration(
                CurrentUser.GetId(),
                input.Credential,
                input.State,
                input.Name));
    }

    public async virtual Task<ListResultDto<IdentityUserPasskeyDto>> GetListAsync()
    {
        await CheckPasskeySupported();

        var user = await GetCurrentUserAsync();
        var passkeys = await UserManager.GetPasskeysAsync(user);

        return new ListResultDto<IdentityUserPasskeyDto>(
            passkeys.Select(ToDto).ToList());
    }

    public async virtual Task<IdentityUserPasskeyDto> GetAsync(string credentialId)
    {
        await CheckPasskeySupported();

        var user = await GetCurrentUserAsync();
        var passkey = await UserManager.GetPasskeyAsync(user, FromBase64Url(credentialId));

        if (passkey == null)
        {
            throw new EntityNotFoundException(typeof(IdentityUserPasskey), credentialId);
        }

        return ToDto(passkey);
    }

    public async virtual Task<IdentityUserPasskeyDto> CreateAsync(CreateIdentityUserPasskeyDto input)
    {
        await CheckPasskeySupported();

        var user = await GetCurrentUserAsync();

        await UserPasskeyManager.CheckMaxinumPasskeysPerUser(user);

        var passkey = new UserPasskeyInfo(
            FromBase64Url(input.CredentialId),
            FromBase64Url(input.PublicKey),
            new DateTimeOffset(Clock.Now),
            0,
            input.Transports ?? [],
            input.IsUserVerified,
            input.IsBackupEligible,
            input.IsBackedUp,
            FromBase64Url(input.AttestationObject),
            Encoding.UTF8.GetBytes(input.ClientDataJson))
        {
            Name = input.Name
        };

        (await UserManager.AddOrUpdatePasskeyAsync(user, passkey)).CheckErrors();

        return ToDto(passkey);
    }

    public async virtual Task<IdentityUserPasskeyDto> UpdateAsync(
        string credentialId,
        UpdateIdentityUserPasskeyDto input)
    {
        await CheckPasskeySupported();

        var user = await GetCurrentUserAsync();
        var passkey = await UserManager.GetPasskeyAsync(user, FromBase64Url(credentialId));

        if (passkey == null)
        {
            throw new EntityNotFoundException(typeof(IdentityUserPasskey), credentialId);
        }

        passkey.Name = input.Name;

        (await UserManager.AddOrUpdatePasskeyAsync(user, passkey)).CheckErrors();

        return ToDto(passkey);
    }

    public async virtual Task DeleteAsync(string credentialId)
    {
        await CheckPasskeySupported();

        var user = await GetCurrentUserAsync();

        (await UserManager.RemovePasskeyAsync(user, FromBase64Url(credentialId))).CheckErrors();
    }

    protected async virtual Task CheckPasskeySupported()
    {
        await IdentityUserPasskeySettingHelper.CheckEnabled(SettingProvider);
    }

    protected virtual IdentityUserPasskeyDto ToDto(UserPasskeyInfo passkey)
    {
        return new IdentityUserPasskeyDto
        {
            CredentialId = ToBase64Url(passkey.CredentialId),
            Name = passkey.Name,
            CreatedAt = passkey.CreatedAt,
            SignCount = passkey.SignCount,
            Transports = passkey.Transports ?? [],
            IsUserVerified = passkey.IsUserVerified,
            IsBackupEligible = passkey.IsBackupEligible,
            IsBackedUp = passkey.IsBackedUp
        };
    }

    protected static string ToBase64Url(byte[] value)
    {
        return Convert.ToBase64String(value)
            .TrimEnd('=')
            .Replace('+', '-')
            .Replace('/', '_');
    }

    protected static byte[] FromBase64Url(string value)
    {
        Check.NotNullOrWhiteSpace(value, nameof(value));

        var base64 = value
            .Replace('-', '+')
            .Replace('_', '/');

        switch (base64.Length % 4)
        {
            case 2:
                base64 += "==";
                break;
            case 3:
                base64 += "=";
                break;
        }

        return Convert.FromBase64String(base64);
    }
}
