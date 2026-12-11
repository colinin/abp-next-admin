using System;
using System.Threading.Tasks;
using Volo.Abp.Identity;

namespace LINGYUN.Abp.Identity.Passkeys;

public interface IIdentityUserPasskeyManager
{
    Task<PasskeyCreationOptions> GetCreationOptionsAsync(IdentityUser user);

    Task RegisterAsync(PasskeyRegistration passkeyRegistration);

    Task CheckMaxinumPasskeysPerUser(IdentityUser user);
}
