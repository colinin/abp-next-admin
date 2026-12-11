using System;
using System.ComponentModel.DataAnnotations;

namespace LINGYUN.Abp.Account;

public class IdentityUserPasskeyDto
{
    /// <summary>
    /// Base64Url编码的凭据标识
    /// </summary>
    public string CredentialId { get; set; } = default!;

    /// <summary>
    /// Passkey名称
    /// </summary>
    public string? Name { get; set; }

    /// <summary>
    /// 创建时间
    /// </summary>
    public DateTimeOffset CreatedAt { get; set; }

    /// <summary>
    /// 签名计数器
    /// </summary>
    public uint SignCount { get; set; }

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
