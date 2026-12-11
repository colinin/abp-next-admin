using System.ComponentModel.DataAnnotations;
using System.Text.Json;
using Volo.Abp.Auditing;
using Volo.Abp.Identity;
using Volo.Abp.Validation;

namespace LINGYUN.Abp.Account;

public class PasskeyRegistrationInput
{
    /// <summary>
    /// 注册状态标识
    /// </summary>
    [Required]
    [DisableAuditing]
    public string State { get; set; } = default!;

    /// <summary>
    /// WebAuthn注册结果
    /// </summary>
    [Required]
    [DisableAuditing]
    public JsonElement Credential { get; set; }

    /// <summary>
    /// Passkey名称
    /// </summary>
    [DynamicStringLength(typeof(IdentityUserPasskeyConsts), nameof(IdentityUserPasskeyConsts.MaxPassKeyNameLength))]
    public string? Name { get; set; }
}
