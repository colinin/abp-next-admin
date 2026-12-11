using LINGYUN.Abp.Identity.Settings;
using System.Threading.Tasks;
using Volo.Abp.AspNetCore.Mvc.UI.Bundling;
using Volo.Abp.Settings;

namespace LINGYUN.Abp.Account.Web.Bundling;

public abstract class UserPasskeyScriptContributor : BundleContributor
{
    public override async Task ConfigureBundleAsync(BundleConfigurationContext context)
    {
        var settingProvider = context.LazyServiceProvider.LazyGetService<ISettingProvider>();
        if (settingProvider != null &&
            await IdentityUserPasskeySettingHelper.IsEnabled(settingProvider))
        {
            await AddGlobalFiles(context);
            await AddInternalFiles(context);
        }
    }

    protected async virtual Task AddGlobalFiles(BundleConfigurationContext context)
    {
        context.Files.Add("https://unpkg.com/@simplewebauthn/browser/dist/bundle/index.umd.min.js");
        context.Files.Add("/client-proxies/passkeys-proxy.js");
    }

    protected async virtual Task AddInternalFiles(BundleConfigurationContext context)
    {

    }
}
