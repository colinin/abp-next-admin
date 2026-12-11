using System.Threading.Tasks;
using Volo.Abp.AspNetCore.Mvc.UI.Bundling;

namespace LINGYUN.Abp.Account.Web.Bundling;

public class AccountProfilePasskeyScriptContributor : UserPasskeyScriptContributor
{
    protected override Task AddInternalFiles(BundleConfigurationContext context)
    {
        context.Files.Add("/Pages/Account/Components/ProfileManagementGroup/Passkey/Index.js");

        return Task.CompletedTask;
    }
}
