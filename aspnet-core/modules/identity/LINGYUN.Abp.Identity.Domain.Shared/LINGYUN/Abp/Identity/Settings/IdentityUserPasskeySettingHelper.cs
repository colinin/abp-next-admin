using JetBrains.Annotations;
using System.Threading.Tasks;
using Volo.Abp;
using Volo.Abp.Settings;

namespace LINGYUN.Abp.Identity.Settings;

public static class IdentityUserPasskeySettingHelper
{
    public static async Task CheckEnabled([NotNull] ISettingProvider settingProvider)
    {
        Check.NotNull(settingProvider, nameof(settingProvider));

        if (!await IsEnabled(settingProvider))
        {
            throw new BusinessException(IdentityErrorCodes.PasskeyIsNotEnabled);
        }
    }

    public static async Task<bool> IsEnabled([NotNull] ISettingProvider settingProvider)
    {
        Check.NotNull(settingProvider, nameof(settingProvider));

        return await settingProvider.IsTrueAsync(IdentitySettingNames.Passkey.Enabled);
    }

    public static async Task<int> GetMaxinumPasskeysPerUser([NotNull] ISettingProvider settingProvider)
    {
        Check.NotNull(settingProvider, nameof(settingProvider));

        return await settingProvider.GetAsync(IdentitySettingNames.Passkey.MaxinumPasskeysPerUser, 10);
    }
}
