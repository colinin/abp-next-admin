namespace LINGYUN.Abp.Account;

public class PasskeyCreationOptionsDto
{
    /// <summary>
    /// WebAuthn创建选项JSON
    /// </summary>
    public string OptionsJson { get; set; } = default!;

    /// <summary>
    /// 注册状态标识
    /// </summary>
    public string State { get; set; } = default!;
}
