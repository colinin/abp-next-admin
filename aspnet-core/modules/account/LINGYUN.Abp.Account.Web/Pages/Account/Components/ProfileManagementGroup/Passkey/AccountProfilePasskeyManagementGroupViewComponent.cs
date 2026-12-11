using Microsoft.AspNetCore.Mvc;
using System.Threading.Tasks;
using Volo.Abp.AspNetCore.Mvc;

namespace LINGYUN.Abp.Account.Web.Pages.Account.Components.ProfileManagementGroup.Passkey;

public class AccountProfilePasskeyManagementGroupViewComponent : AbpViewComponent
{
    public AccountProfilePasskeyManagementGroupViewComponent()
    {
    }

    public async virtual Task<IViewComponentResult> InvokeAsync()
    {
        await Task.CompletedTask;

        return View("~/Pages/Account/Components/ProfileManagementGroup/Passkey/Index.cshtml");
    }
}
