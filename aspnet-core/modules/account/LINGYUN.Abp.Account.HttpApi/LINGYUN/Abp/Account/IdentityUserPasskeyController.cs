using Asp.Versioning;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Threading.Tasks;
using Volo.Abp;
using Volo.Abp.Account;
using Volo.Abp.Application.Dtos;
using Volo.Abp.AspNetCore.Mvc;

namespace LINGYUN.Abp.Account;

[Authorize]
[Area("account")]
[ControllerName("Passkey")]
[Route($"/api/{AccountRemoteServiceConsts.ModuleName}/my-passkeys")]
[RemoteService(Name = AccountRemoteServiceConsts.RemoteServiceName)]
public class IdentityUserPasskeyController : AbpControllerBase, IIdentityUserPasskeyAppService
{
    private readonly IIdentityUserPasskeyAppService _service;

    public IdentityUserPasskeyController(
        IIdentityUserPasskeyAppService service)
    {
        _service = service;
    }

    [HttpGet]
    public virtual Task<ListResultDto<IdentityUserPasskeyDto>> GetListAsync()
    {
        return _service.GetListAsync();
    }

    [HttpGet]
    [Route("{credentialId}")]
    public virtual Task<IdentityUserPasskeyDto> GetAsync(string credentialId)
    {
        return _service.GetAsync(credentialId);
    }

    [HttpPost]
    public virtual Task<IdentityUserPasskeyDto> CreateAsync(CreateIdentityUserPasskeyDto input)
    {
        return _service.CreateAsync(input);
    }

    [HttpPut]
    [Route("{credentialId}")]
    public virtual Task<IdentityUserPasskeyDto> UpdateAsync(
        string credentialId,
        UpdateIdentityUserPasskeyDto input)
    {
        return _service.UpdateAsync(credentialId, input);
    }

    [HttpDelete]
    [Route("{credentialId}")]
    public virtual Task DeleteAsync(string credentialId)
    {
        return _service.DeleteAsync(credentialId);
    }

    [HttpPost]
    [Route("creation-options")]
    public virtual Task<PasskeyCreationOptionsDto> GetCreationOptionsAsync()
    {
        return _service.GetCreationOptionsAsync();
    }

    [HttpPost]
    [Route("register")]
    public virtual Task RegisterAsync(PasskeyRegistrationInput input)
    {
        return _service.RegisterAsync(input);
    }
}
