using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.ComponentModel.DataAnnotations;
using System.Threading.Tasks;
using Volo.Abp.Account.Web.Pages.Account;

namespace LINGYUN.Abp.Account.Web.Pages.Account.Components.ProfileManagementGroup.Passkey;

[Authorize]
public class RenameModalModel : AccountPageModel
{
    [BindProperty]
    [HiddenInput]
    public string CredentialId { get; set; } = default!;

    [BindProperty]
    [Required]
    [StringLength(64)]
    public string Name { get; set; } = default!;

    protected IIdentityUserPasskeyAppService PasskeyAppService { get; }

    public RenameModalModel(IIdentityUserPasskeyAppService passkeyAppService)
    {
        PasskeyAppService = passkeyAppService;
    }

    public async virtual Task<IActionResult> OnGetAsync(string credentialId)
    {
        var passkey = await PasskeyAppService.GetAsync(credentialId);

        CredentialId = passkey.CredentialId;
        Name = passkey.Name ?? string.Empty;

        return Page();
    }

    public async virtual Task<IActionResult> OnPostAsync()
    {
        ValidateModel();

        await PasskeyAppService.UpdateAsync(
            CredentialId,
            new UpdateIdentityUserPasskeyDto
            {
                Name = Name
            });

        return NoContent();
    }
}
