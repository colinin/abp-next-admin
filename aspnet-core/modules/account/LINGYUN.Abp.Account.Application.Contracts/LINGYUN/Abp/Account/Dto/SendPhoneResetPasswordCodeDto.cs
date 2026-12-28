using System.ComponentModel.DataAnnotations;
using PhoneNumbers.Extensions;
using Volo.Abp.Identity;
using Volo.Abp.Validation;

namespace LINGYUN.Abp.Account;

public class SendPhoneResetPasswordCodeDto
{
    [Required]
    [PhoneNumber(Region = "CN")]
    [DynamicStringLength(typeof(IdentityUserConsts), nameof(IdentityUserConsts.MaxPhoneNumberLength))]
    [Display(Name = "PhoneNumber")]
    public string PhoneNumber { get; set; } = default!;
}
