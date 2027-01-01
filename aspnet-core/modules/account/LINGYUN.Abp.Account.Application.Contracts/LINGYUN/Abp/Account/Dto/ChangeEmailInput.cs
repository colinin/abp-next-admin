using System.ComponentModel.DataAnnotations;
using Volo.Abp.Auditing;
using Volo.Abp.Identity;
using Volo.Abp.Validation;

namespace LINGYUN.Abp.Account;

public class ChangeEmailInput
{
    /// <summary>
    /// 新邮件地址
    /// </summary>
    [Required]
    [EmailAddress]
    [DynamicStringLength(typeof(IdentityUserConsts), nameof(IdentityUserConsts.MaxEmailLength))]
    [Display(Name = "EmailAddress")]
    public string NewEmail { get; set; } = default!;
    /// <summary>
    /// 安全验证码
    /// </summary>
    [Required]
    [DisableAuditing]
    [StringLength(6, MinimumLength = 6)]
    [Display(Name = "EmailVerifyCode")]
    public string Code { get; set; } = default!;
}
