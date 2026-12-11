using System.ComponentModel.DataAnnotations;
using Volo.Abp.Auditing;
using Volo.Abp.Identity;
using Volo.Abp.Validation;

namespace LINGYUN.Abp.Account;

public class CreateIdentityUserPasskeyDto
{
    /// <summary>
    /// Base64Url编码的凭据标识
    /// </summary>
    [Required]
    [DisableAuditing]
    [DynamicStringLength(typeof(IdentityUserPasskeyConsts), nameof(IdentityUserPasskeyConsts.MaxCredentialIdLength))]
    public string CredentialId { get; set; } = default!;

    /// <summary>
    /// Base64Url编码的公钥
    /// </summary>
    [Required]
    [DisableAuditing]
    public string PublicKey { get; set; } = default!;

    /// <summary>
    /// Base64Url编码的认证器数据
    /// </summary>
    [Required]
    [DisableAuditing]
    public string AttestationObject { get; set; } = default!;

    /// <summary>
    /// 客户端数据JSON
    /// </summary>
    [Required]
    [DisableAuditing]
    public string ClientDataJson { get; set; } = default!;

    /// <summary>
    /// Passkey名称
    /// </summary>
    [DynamicStringLength(typeof(IdentityUserPasskeyConsts), nameof(IdentityUserPasskeyConsts.MaxPassKeyNameLength))]
    public string? Name { get; set; }

    /// <summary>
    /// 支持的传输方式
    /// </summary>
    public string[] Transports { get; set; } = [];

    /// <summary>
    /// 是否已验证用户
    /// </summary>
    public bool IsUserVerified { get; set; }

    /// <summary>
    /// 是否支持备份
    /// </summary>
    public bool IsBackupEligible { get; set; }

    /// <summary>
    /// 是否已备份
    /// </summary>
    public bool IsBackedUp { get; set; }
}
