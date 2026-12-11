using System.Threading.Tasks;
using Volo.Abp.AspNetCore.Mvc.UI.Bundling;

namespace LINGYUN.Abp.Account.Web.Bundling;

public class UserPasskeyLoginScriptContributor : UserPasskeyScriptContributor
{
    protected override Task AddInternalFiles(BundleConfigurationContext context)
    {
        context.Files.Add("/Pages/Account/PasskeyLogin.js");

        return Task.CompletedTask;
    }
}
