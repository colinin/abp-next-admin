namespace LINGYUN.Abp.Identity.Passkeys;

public class PasskeyCreationOptions
{
    /// <summary>
    /// WebAuthn创建选项JSON
    /// </summary>
    public string Payload { get; set; } = default!;

    /// <summary>
    /// 注册状态标识
    /// </summary>
    public string State { get; set; } = default!;
    public PasskeyCreationOptions(string payload, string state)
    {
        Payload = payload;
        State = state;
    }
}
