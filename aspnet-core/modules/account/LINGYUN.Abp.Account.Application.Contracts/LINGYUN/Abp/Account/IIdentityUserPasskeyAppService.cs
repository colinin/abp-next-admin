using System;
using System.Collections.Generic;
using System.Threading.Tasks;
using Volo.Abp.Application.Dtos;
using Volo.Abp.Application.Services;

namespace LINGYUN.Abp.Account;

public interface IIdentityUserPasskeyAppService : IApplicationService
{
    /// <summary>
    /// 获取当前用户的Passkey列表
    /// </summary>
    Task<ListResultDto<IdentityUserPasskeyDto>> GetListAsync();

    /// <summary>
    /// 获取当前用户指定的Passkey
    /// </summary>
    Task<IdentityUserPasskeyDto> GetAsync(string credentialId);

    /// <summary>
    /// 注册一个已经通过WebAuthn验证的Passkey
    /// </summary>
    Task<IdentityUserPasskeyDto> CreateAsync(CreateIdentityUserPasskeyDto input);

    /// <summary>
    /// 修改当前用户Passkey的名称
    /// </summary>
    Task<IdentityUserPasskeyDto> UpdateAsync(string credentialId, UpdateIdentityUserPasskeyDto input);

    /// <summary>
    /// 删除当前用户的Passkey
    /// </summary>
    Task DeleteAsync(string credentialId);

    /// <summary>
    /// 获取当前用户注册选项
    /// </summary>
    /// <returns></returns>
    Task<PasskeyCreationOptionsDto> GetCreationOptionsAsync();

    /// <summary>
    /// 注册当前用户Passkey
    /// </summary>
    /// <param name="input"></param>
    /// <returns></returns>
    Task RegisterAsync(PasskeyRegistrationInput input);
}
