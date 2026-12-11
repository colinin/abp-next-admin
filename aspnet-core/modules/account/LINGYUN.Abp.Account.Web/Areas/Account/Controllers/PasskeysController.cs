using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using Microsoft.Extensions.DependencyInjection;
using System.Threading.Tasks;
using Volo.Abp;
using Volo.Abp.Account;
using Volo.Abp.AspNetCore.Mvc;
using Volo.Abp.Identity.AspNetCore;

namespace LINGYUN.Abp.Account.Web.Areas.Account.Controllers;

[Controller]
[Area(AccountRemoteServiceConsts.ModuleName)]
[Route($"api/{AccountRemoteServiceConsts.ModuleName}/passkeys")]
[RemoteService(Name = AccountRemoteServiceConsts.RemoteServiceName)]
public class PasskeysController : AbpControllerBase
{
    [HttpGet]
    [Route("request-options")]
    public async virtual Task<IActionResult> PasskeysRequestOptionsAsync()
    {
        // TODO: [FromServices] AbpSignInManager signInManager
        var signInManager = HttpContext.RequestServices.GetRequiredService<AbpSignInManager>();

        var options = await signInManager.MakePasskeyRequestOptionsAsync(null);

        return Ok(options);
    }
}
