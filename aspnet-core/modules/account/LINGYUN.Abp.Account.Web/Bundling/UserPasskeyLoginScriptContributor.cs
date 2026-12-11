using LINGYUN.Abp.Identity.Settings;
using System.Threading.Tasks;
using Volo.Abp.AspNetCore.Mvc.UI.Bundling;
using Volo.Abp.Settings;

namespace LINGYUN.Abp.Account.Web.Bundling;

public class UserPasskeyLoginScriptContributor : BundleContributor
{
    public override async Task ConfigureBundleAsync(BundleConfigurationContext context)
    {
        var settingProvider = context.LazyServiceProvider.LazyGetService<ISettingProvider>();
        if (settingProvider != null &&
            await IdentityUserPasskeySettingHelper.IsEnabled(settingProvider))
        {
            context.Files.Add("https://unpkg.com/@simplewebauthn/browser/dist/bundle/index.umd.min.js");
            context.Files.Add("/client-proxies/passkeys-proxy.js");
            context.Files.Add("/Pages/Account/PasskeyLogin.js");
        }
    }
}
