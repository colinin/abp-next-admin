using LINGYUN.Abp.Account.Dto;
using LINGYUN.Abp.Account.Security;
using LINGYUN.Abp.Identity;
using LINGYUN.Abp.Identity.Security;
using LINGYUN.Abp.Identity.Session;
using LINGYUN.Abp.Identity.Settings;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Identity;
using Microsoft.Extensions.Caching.Distributed;
using Microsoft.Extensions.Options;
using System;
using System.Linq;
using System.Net;
using System.Text;
using System.Threading.Tasks;
using System.Web;
using Volo.Abp;
using Volo.Abp.Account.Localization;
using Volo.Abp.Application.Dtos;
using Volo.Abp.Caching;
using Volo.Abp.Content;
using Volo.Abp.Data;
using Volo.Abp.Identity;
using Volo.Abp.Settings;
using Volo.Abp.Users;
using IIdentitySessionRepository = LINGYUN.Abp.Identity.IIdentitySessionRepository;

namespace LINGYUN.Abp.Account;

[Authorize]
public class MyProfileAppService : AccountApplicationServiceBase, IMyProfileAppService
{
    protected IDistributedCache<SecurityTokenCacheItem> SecurityTokenCache { get; }
    protected Identity.IIdentityUserRepository UserRepository { get; }
    protected IdentitySecurityLogManager IdentitySecurityLogManager { get; }
    protected IdentityTwoFactorManager IdentityTwoFactorManager => LazyServiceProvider.LazyGetRequiredService<IdentityTwoFactorManager>();
    protected IAccountSmsSecurityCodeSender SmsSecurityCodeSender => LazyServiceProvider.LazyGetRequiredService<IAccountSmsSecurityCodeSender>();
    protected IAccountEmailSecurityCodeSender EmailSecurityCodeSender => LazyServiceProvider.LazyGetRequiredService<IAccountEmailSecurityCodeSender>();
    protected IAuthenticatorUriGenerator AuthenticatorUriGenerator => LazyServiceProvider.LazyGetRequiredService<IAuthenticatorUriGenerator>();
    protected IIdentitySessionManager IdentitySessionManager => LazyServiceProvider.LazyGetRequiredService<IIdentitySessionManager>();
    protected IIdentitySessionRepository IdentitySessionRepository => LazyServiceProvider.LazyGetRequiredService<IIdentitySessionRepository>();
    protected IUserPictureProvider UserPictureProvider => LazyServiceProvider.LazyGetRequiredService<IUserPictureProvider>();

    public MyProfileAppService(
        Identity.IIdentityUserRepository userRepository,
        IdentitySecurityLogManager identitySecurityLogManager,
        IDistributedCache<SecurityTokenCacheItem> securityTokenCache)
    {
        UserRepository = userRepository;
        IdentitySecurityLogManager = identitySecurityLogManager;
        SecurityTokenCache = securityTokenCache;

        LocalizationResource = typeof(AccountResource);
    }

    public async virtual Task ChangePictureAsync(ChangePictureInput input)
    {
        var user = await GetCurrentUserAsync();
        var pictureId = input.File.FileName ?? $"{GuidGenerator.Create():n}.jpg";

        await UserPictureProvider.SetPictureAsync(user, input.File.GetStream(), pictureId);

        await CurrentUnitOfWork!.SaveChangesAsync();

        await IdentitySecurityLogManager.SaveAsync(new IdentitySecurityLogContext
        {
            Identity = IdentitySecurityLogIdentityConsts.Identity,
            Action = IdentitySecurityLogExtendActionConsts.ChangeProfilePicture,
            UserName = user.UserName,
        });
    }

    public async virtual Task<IRemoteStreamContent> GetPictureAsync()
    {
        var userId = CurrentUser.GetId().ToString("N");

        var stream = await UserPictureProvider.GetPictureAsync(userId);

        return new RemoteStreamContent(stream, contentType: "image/jpeg");
    }

    public async virtual Task<PagedResultDto<IdentitySessionDto>> GetSessionsAsync(GetMySessionsInput input)
    {
        var userId = CurrentUser.GetId();
        var totalCount = await IdentitySessionRepository.GetCountAsync(
            userId, input.Device, input.ClientId);
        var identitySessions = await IdentitySessionRepository.GetListAsync(
            input.Sorting, input.MaxResultCount, input.SkipCount,
            userId, input.Device, input.ClientId);

        return new PagedResultDto<IdentitySessionDto>(totalCount,
            identitySessions.Select(session =>
            {
                var sessionDto = new IdentitySessionDto
                {
                    Id = session.Id,
                    SessionId = session.SessionId,
                    SignedIn = session.SignedIn,
                    ClientId = session.ClientId,
                    Device = session.Device,
                    UserId = session.UserId,
                    DeviceInfo = session.DeviceInfo,
                    IpAddresses = session.IpAddresses,
                    LastAccessed = session.LastAccessed,
                };

                foreach (var prop in session.ExtraProperties)
                {
                    sessionDto.SetProperty(prop.Key, prop.Value);
                }

                return sessionDto;
            }).ToList());
    }

    public async virtual Task RevokeSessionAsync(string sessionId)
    {
        var user = await GetCurrentUserAsync();

        await IdentitySessionManager.RevokeSessionAsync(sessionId);

        await IdentitySecurityLogManager.SaveAsync(new IdentitySecurityLogContext
        {
            Identity = IdentitySecurityLogIdentityConsts.Identity,
            Action = IdentitySecurityLogExtendActionConsts.RevokeSession,
            UserName = user.UserName,
        }.WithProperty("SessionId", sessionId));
    }

    public async virtual Task<TwoFactorEnabledDto> GetTwoFactorEnabledAsync()
    {
        var user = await GetCurrentUserAsync();

        return new TwoFactorEnabledDto
        {
            Enabled = await UserManager.GetTwoFactorEnabledAsync(user),
        };
    }

    public async virtual Task ChangeTwoFactorEnabledAsync(TwoFactorEnabledDto input)
    {
        if (!await SettingProvider.IsTrueAsync(IdentitySettingNames.Security.UsersCanChangeTwoFactor))
        {
            throw new BusinessException(
                Volo.Abp.Identity.IdentityErrorCodes.CanNotChangeTwoFactor,
                "It's not allowed to change two factor setting!");
        }

        if (!input.Enabled && await IdentityTwoFactorManager.IsForcedEnableAsync())
        {
            throw new BusinessException(
                Volo.Abp.Identity.IdentityErrorCodes.UsersCanNotChangeTwoFactor,
                "You can't change your two factor setting!");
        }
        // TODO: Abp官方移除了双因素的设置,不排除以后会增加,如果在用户接口中启用了双因素认证,可能造成登录失败!
        var user = await GetCurrentUserAsync();

        (await UserManager.SetTwoFactorEnabledWithAccountConfirmedAsync(user, input.Enabled)).CheckErrors();

        await CurrentUnitOfWork!.SaveChangesAsync();

        await IdentitySecurityLogManager.SaveAsync(new IdentitySecurityLogContext
        {
            Identity = IdentitySecurityLogIdentityConsts.Identity,
            Action = input.Enabled 
                ? IdentitySecurityLogActionConsts.TwoFactorEnabled 
                : IdentitySecurityLogActionConsts.TwoFactorDisabled,
            UserName = user.UserName,
        });
    }

    public async virtual Task SendChangePhoneNumberCodeAsync(SendChangePhoneNumberCodeInput input)
    {
        var securityTokenCacheKey = SecurityTokenCacheItem.CalculateSmsCacheKey(input.NewPhoneNumber, "SmsChangePhoneNumber");

        // 是否已有用户使用手机号绑定
        if (await UserRepository.IsPhoneNumberConfirmedAsync(input.NewPhoneNumber))
        {
            throw new BusinessException(Identity.IdentityErrorCodes.DuplicatePhoneNumber);
        }
        var user = await GetCurrentUserAsync();

        var template = await SettingProvider.GetOrNullAsync(Identity.Settings.IdentitySettingNames.User.SmsPhoneNumberConfirmed);
        var token = await UserManager.GenerateChangePhoneNumberTokenAsync(user, input.NewPhoneNumber);
        // 发送验证码
        await SmsSecurityCodeSender.SendAsync(input.NewPhoneNumber, token, template!);

        var interval = await SettingProvider.GetAsync(Identity.Settings.IdentitySettingNames.User.SmsRepetInterval, 1);
        var securityTokenCacheItem = new SecurityTokenCacheItem(token, user.Id, user.ConcurrencyStamp);
        await SecurityTokenCache
            .SetAsync(securityTokenCacheKey, securityTokenCacheItem,
                new DistributedCacheEntryOptions
                {
                    AbsoluteExpiration = DateTimeOffset.Now.AddMinutes(interval)
                });
    }

    public async virtual Task ChangePhoneNumberAsync(ChangePhoneNumberInput input)
    {
        // 是否已有用户使用手机号绑定
        if (await UserRepository.IsPhoneNumberConfirmedAsync(input.NewPhoneNumber))
        {
            throw new BusinessException(Identity.IdentityErrorCodes.DuplicatePhoneNumber);
        }
        var user = await GetCurrentUserAsync();
        // 更换手机号
        (await UserManager.ChangePhoneNumberAsync(user, input.NewPhoneNumber, input.Code)).CheckErrors();

        await CurrentUnitOfWork!.SaveChangesAsync();

        var securityTokenCacheKey = SecurityTokenCacheItem.CalculateSmsCacheKey(input.NewPhoneNumber, "SmsChangePhoneNumber");
        await SecurityTokenCache.RemoveAsync(securityTokenCacheKey);

        await IdentitySecurityLogManager.SaveAsync(new IdentitySecurityLogContext
        {
            Identity = IdentitySecurityLogIdentityConsts.Identity,
            Action = IdentitySecurityLogActionConsts.ChangePhoneNumber,
            UserName = user.UserName,
        });
    }

    public async virtual Task SendChangeEmailCodeAsync(SendChangeEmailCodeInput input)
    {
        await CheckEmailUpdateEnabledAsync();

        var newEmail = input.NewEmail.Trim();
        var user = await GetCurrentUserAsync();

        await CheckNewEmailNotBeUsedAsync(newEmail, user.Id);

        var purpose = $"{UserTwoFactorTokenProviderConsts.EmailAddressChangePurpose}:{newEmail}";
        var code = await UserManager.GenerateUserTokenAsync(
            user,
            UserTwoFactorTokenProviderConsts.EmailAddressChangeTokenProvider,
            purpose);

        await EmailSecurityCodeSender.SendLoginCodeAsync(code, user.UserName, newEmail);
    }

    public async virtual Task ChangeEmailAsync(ChangeEmailInput input)
    {
        await CheckEmailUpdateEnabledAsync();

        var newEmail = input.NewEmail.Trim();
        var user = await GetCurrentUserAsync();

        await CheckNewEmailNotBeUsedAsync(newEmail, user.Id);

        var purpose = $"{UserTwoFactorTokenProviderConsts.EmailAddressChangePurpose}:{newEmail}";
        var verified = await UserManager.VerifyUserTokenAsync(
            user,
            UserTwoFactorTokenProviderConsts.EmailAddressChangeTokenProvider,
            purpose,
            input.Code);
        if (!verified)
        {
            throw new UserFriendlyException(L["InvalidVerifyCode"]);
        }

        (await UserManager.SetEmailAsync(user, newEmail)).CheckErrors();
        user.SetEmailConfirmed(true);
        (await UserManager.UpdateAsync(user)).CheckErrors();

        await CurrentUnitOfWork!.SaveChangesAsync();

        await IdentitySecurityLogManager.SaveAsync(new IdentitySecurityLogContext
        {
            Identity = IdentitySecurityLogIdentityConsts.Identity,
            Action = IdentitySecurityLogActionConsts.ChangeEmail,
            UserName = user.UserName,
        });
    }

    public async virtual Task SendEmailConfirmLinkAsync(SendEmailConfirmCodeDto input)
    {
        var user = await UserManager.FindByEmailAsync(input.Email)
            ?? throw new UserFriendlyException(L["Volo.Account:InvalidEmailAddress", input.Email]);

        if (user.EmailConfirmed)
        {
            throw new BusinessException(Identity.IdentityErrorCodes.DuplicateConfirmEmailAddress);
        }

        var token = await UserManager.GenerateEmailConfirmationTokenAsync(user);
        var confirmToken = WebUtility.UrlEncode(token);

        await EmailSecurityCodeSender.SendConfirmLinkAsync(
            user.Id,
            user.Email,
            confirmToken,
            input.AppName,
            input.ReturnUrl,
            input.ReturnUrlHash,
            user.TenantId);
    }

    public async virtual Task ConfirmEmailAsync(ConfirmEmailInput input)
    {
        await IdentityOptions.SetAsync();

        var user = await UserManager.GetByIdAsync(CurrentUser.GetId());

        // 字符编码错误
        var confirmToken = HttpUtility.UrlDecode(input.ConfirmToken); ;
        (await UserManager.ConfirmEmailAsync(user, confirmToken)).CheckErrors();

        await IdentitySecurityLogManager.SaveAsync(new IdentitySecurityLogContext
        {
            Identity = IdentitySecurityLogIdentityConsts.Identity,
            Action = IdentitySecurityLogActionConsts.ChangeEmail,
            UserName = user.UserName,
        });
    }

    public async virtual Task<AuthenticatorDto> GetAuthenticatorAsync()
    {
        await IdentityOptions.SetAsync();

        var user = await UserManager.GetByIdAsync(CurrentUser.GetId());

        var hasAuthenticatorEnabled = user.GetProperty(UserManager.Options.Tokens.AuthenticatorTokenProvider, false);
        if (hasAuthenticatorEnabled)
        {
            return new AuthenticatorDto
            {
                IsAuthenticated = true,
            };
        }

        var userEmail = await UserManager.GetEmailAsync(user);
        var unformattedKey = await UserManager.GetAuthenticatorKeyAsync(user);
        if (string.IsNullOrEmpty(unformattedKey))
        {
            await UserManager.ResetAuthenticatorKeyAsync(user);
            unformattedKey = await UserManager.GetAuthenticatorKeyAsync(user);
        }

        var authenticatorUri = AuthenticatorUriGenerator.Generate(userEmail!, unformattedKey!);

        return new AuthenticatorDto
        {
            SharedKey = FormatKey(unformattedKey),
            AuthenticatorUri = authenticatorUri,
        };
    }

    public async virtual Task<AuthenticatorRecoveryCodeDto> VerifyAuthenticatorCodeAsync(VerifyAuthenticatorCodeInput input)
    {
        await IdentityOptions.SetAsync();

        var user = await UserManager.GetByIdAsync(CurrentUser.GetId());

        var tokenValid = await UserManager.VerifyTwoFactorTokenAsync(user, 
            UserManager.Options.Tokens.AuthenticatorTokenProvider, input.AuthenticatorCode);
        if (!tokenValid)
        {
            throw new BusinessException(Identity.IdentityErrorCodes.AuthenticatorTokenInValid);
        }

        var recoveryCodeNumber = await IdentityTwoFactorBehaviourSettingHelper.GetGenerateRecoveryCodeNumber(SettingProvider);
        var recoveryCodes = await UserManager.GenerateNewTwoFactorRecoveryCodesAsync(user, recoveryCodeNumber);

        user.SetProperty(UserManager.Options.Tokens.AuthenticatorTokenProvider, true);

        (await UserManager.UpdateAsync(user)).CheckErrors();

        await CurrentUnitOfWork!.SaveChangesAsync();

        await IdentitySecurityLogManager.SaveAsync(new IdentitySecurityLogContext()
        {
            Identity = IdentitySecurityLogIdentityConsts.Identity,
            Action = IdentitySecurityLogExtendActionConsts.VerifyAuthenticator,
            UserName = user.UserName
        });

        return new AuthenticatorRecoveryCodeDto
        {
            RecoveryCodes = recoveryCodes?.ToList(),
        };
    }

    public async virtual Task ResetAuthenticatorAsync()
    {
        await IdentityOptions.SetAsync();

        var user = await UserManager.GetByIdAsync(CurrentUser.GetId());

        user.RemoveProperty(UserManager.Options.Tokens.AuthenticatorTokenProvider);

        await UserManager.ResetAuthenticatorKeyAsync(user);
        await UserStore.ReplaceCodesAsync(user, new string[0]);

        var validTwoFactorProviders = await UserManager.GetValidTwoFactorProvidersAsync(user);
        if (!validTwoFactorProviders
            .Where(provider => provider != UserManager.Options.Tokens.AuthenticatorTokenProvider)
            .Any())
        {
            // 如果用户没有任何双因素认证提供程序,则禁用二次认证,否则将造成无法登录
            await UserManager.SetTwoFactorEnabledAsync(user, false);
        }

        (await UserManager.UpdateAsync(user)).CheckErrors();

        await IdentitySecurityLogManager.SaveAsync(new IdentitySecurityLogContext()
        {
            Identity = IdentitySecurityLogIdentityConsts.Identity,
            Action = IdentitySecurityLogExtendActionConsts.ResetAuthenticator,
            UserName = user.UserName
        });

        await CurrentUnitOfWork!.SaveChangesAsync();
    }

    public async virtual Task<AuthenticatorRecoveryCodeCountDto> GetRecoveryCodeCountAsync()
    {
        await IdentityOptions.SetAsync();

        var user = await UserManager.GetByIdAsync(CurrentUser.GetId());

        var recoveryCodeNumber = await IdentityTwoFactorBehaviourSettingHelper.GetGenerateRecoveryCodeNumber(SettingProvider);
        var redeemCodeNumber = await UserManager.CountRecoveryCodesAsync(user);

        return new AuthenticatorRecoveryCodeCountDto
        {
            RecoveryCodeNumber = recoveryCodeNumber,
            AvailableNumber = recoveryCodeNumber - redeemCodeNumber,
        };
    }

    public async virtual Task<AuthenticatorRecoveryCodeDto> ResetRecoveryCodeAsync()
    {
        await IdentityOptions.SetAsync();

        var user = await UserManager.GetByIdAsync(CurrentUser.GetId());
        var recoveryCodeNumber = await IdentityTwoFactorBehaviourSettingHelper.GetGenerateRecoveryCodeNumber(SettingProvider);
        var recoveryCodes = await UserManager.GenerateNewTwoFactorRecoveryCodesAsync(user, recoveryCodeNumber);

        (await UserManager.UpdateAsync(user)).CheckErrors();

        await CurrentUnitOfWork!.SaveChangesAsync();

        return new AuthenticatorRecoveryCodeDto
        {
            RecoveryCodes = recoveryCodes?.ToList(),
        };
    }

    protected async virtual Task CheckEmailUpdateEnabledAsync()
    {
        if (!await SettingProvider.IsTrueAsync(
            Volo.Abp.Identity.Settings.IdentitySettingNames.User.IsEmailUpdateEnabled))
        {
            throw new BusinessException(Identity.IdentityErrorCodes.UsersCanNotChangeEmailAddress);
        }
    }

    protected async virtual Task CheckNewEmailNotBeUsedAsync(string newEmail, Guid userId)
    {
        var existingUser = await UserRepository.FindByNormalizedEmailAsync(newEmail, includeDetails: false);
        if (existingUser != null && existingUser.Id != userId)
        {
            throw new UserFriendlyException(L["DuplicateEmailAddress"]);
        }
    }

    private static string? FormatKey(string? unformattedKey)
    {
        if (unformattedKey.IsNullOrWhiteSpace())
        {
            return null;
        }
        var result = new StringBuilder();
        var currentPosition = 0;
        while (currentPosition + 4 < unformattedKey.Length)
        {
            result.Append(unformattedKey.AsSpan(currentPosition, 4)).Append(' ');
            currentPosition += 4;
        }
        if (currentPosition < unformattedKey.Length)
        {
            result.Append(unformattedKey.AsSpan(currentPosition));
        }

        return result.ToString().ToLowerInvariant();
    }
}
