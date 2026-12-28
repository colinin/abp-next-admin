using System.ComponentModel.DataAnnotations;
using Volo.Abp.Identity;
using Volo.Abp.Validation;

namespace LINGYUN.Abp.Account;

public class SendChangeEmailCodeInput
{
    /// <summary>
    /// 新邮件地址
    /// </summary>
    [Required]
    [EmailAddress]
    [DynamicStringLength(typeof(IdentityUserConsts), nameof(IdentityUserConsts.MaxEmailLength))]
    [Display(Name = "EmailAddress")]
    public string NewEmail { get; set; } = default!;
}
