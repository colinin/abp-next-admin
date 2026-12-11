using System;
using System.Text.Json;

namespace LINGYUN.Abp.Identity.Passkeys;

public class PasskeyRegistration
{
    /// <summary>
    /// 用户Id
    /// </summary>
    public Guid UserId { get; set; }

    /// <summary>
    /// 注册状态标识
    /// </summary>
    public string State { get; set; } = default!;

    /// <summary>
    /// WebAuthn注册结果
    /// </summary>
    public JsonElement Credential { get; set; }

    /// <summary>
    /// Passkey名称
    /// </summary>
    public string? Name { get; set; }

    public PasskeyRegistration(
        Guid userId,
        JsonElement credential,
        string state,
        string? name = null)
    {
        UserId = userId;
        Credential = credential;
        State = state;
        Name = name;
    }
}
