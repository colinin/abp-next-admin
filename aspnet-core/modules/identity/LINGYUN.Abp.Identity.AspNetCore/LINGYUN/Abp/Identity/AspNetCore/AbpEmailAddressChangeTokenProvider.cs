using Microsoft.AspNetCore.Identity;
using System.Threading.Tasks;
using IdentityUser = Volo.Abp.Identity.IdentityUser;

namespace LINGYUN.Abp.Identity.AspNetCore;

public class AbpEmailAddressChangeTokenProvider : TotpSecurityStampBasedTokenProvider<IdentityUser>
{
    public const string ProviderName = UserTwoFactorTokenProviderConsts.EmailAddressChangeTokenProvider;

    public override Task<bool> CanGenerateTwoFactorTokenAsync(UserManager<IdentityUser> manager, IdentityUser user)
    {
        return Task.FromResult(manager.SupportsUserEmail);
    }
}
