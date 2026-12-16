using LINGYUN.Abp.OperationRateLimitingManagement.Dtos;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System;
using System.Threading.Tasks;
using Volo.Abp;
using Volo.Abp.Application.Dtos;
using Volo.Abp.AspNetCore.Mvc;

namespace LINGYUN.Abp.OperationRateLimitingManagement;

[Authorize]
[Controller]
[Area(OperationRateLimitingManagementRemoteServiceConsts.ModuleName)]
[RemoteService(Name = OperationRateLimitingManagementRemoteServiceConsts.RemoteServiceName)]
[Route($"api/{OperationRateLimitingManagementRemoteServiceConsts.ModuleName}/policies")]
public class OperationRateLimitingPolicyController :
    AbpControllerBase,
    IOperationRateLimitingPolicyAppService
{
    protected IOperationRateLimitingPolicyAppService PolicyAppService { get; }

    public OperationRateLimitingPolicyController(
        IOperationRateLimitingPolicyAppService policyAppService)
    {
        PolicyAppService = policyAppService;
    }

    [HttpGet]
    public virtual Task<PagedResultDto<OperationRateLimitingPolicyDto>> GetListAsync(
        GetOperationRateLimitingPoliciesInput input)
    {
        return PolicyAppService.GetListAsync(input);
    }

    [HttpGet]
    [Route("{id}")]
    public virtual Task<OperationRateLimitingPolicyDto> GetAsync(Guid id)
    {
        return PolicyAppService.GetAsync(id);
    }

    [HttpPost]
    public virtual Task<OperationRateLimitingPolicyDto> CreateAsync(
        CreateOperationRateLimitingPolicyDto input)
    {
        return PolicyAppService.CreateAsync(input);
    }

    [HttpPut]
    [Route("{id}")]
    public virtual Task<OperationRateLimitingPolicyDto> UpdateAsync(
        Guid id,
        UpdateOperationRateLimitingPolicyDto input)
    {
        return PolicyAppService.UpdateAsync(id, input);
    }

    [HttpDelete]
    [Route("{id}")]
    public virtual Task DeleteAsync(Guid id)
    {
        return PolicyAppService.DeleteAsync(id);
    }
}
