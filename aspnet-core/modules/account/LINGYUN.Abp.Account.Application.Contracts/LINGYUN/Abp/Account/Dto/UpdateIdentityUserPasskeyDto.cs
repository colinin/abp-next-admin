using System.ComponentModel.DataAnnotations;
using Volo.Abp.Identity;
using Volo.Abp.Validation;

namespace LINGYUN.Abp.Account;

public class UpdateIdentityUserPasskeyDto
{
    /// <summary>
    /// Passkey名称
    /// </summary>
    [Required]
    [DynamicStringLength(typeof(IdentityUserPasskeyConsts), nameof(IdentityUserPasskeyConsts.MaxPassKeyNameLength))]
    public string Name { get; set; } = default!;
}
