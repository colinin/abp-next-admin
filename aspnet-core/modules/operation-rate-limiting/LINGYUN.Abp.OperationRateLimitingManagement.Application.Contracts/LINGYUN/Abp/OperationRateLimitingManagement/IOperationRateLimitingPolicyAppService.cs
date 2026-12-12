using LINGYUN.Abp.OperationRateLimitingManagement.Dtos;
using System;
using System.Threading.Tasks;
using Volo.Abp.Application.Dtos;
using Volo.Abp.Application.Services;

namespace LINGYUN.Abp.OperationRateLimitingManagement;

public interface IOperationRateLimitingPolicyAppService : IApplicationService
{
    Task<PagedResultDto<OperationRateLimitingPolicyDto>> GetListAsync(
        GetOperationRateLimitingPoliciesInput input);

    Task<OperationRateLimitingPolicyDto> GetAsync(Guid id);

    Task<OperationRateLimitingPolicyDto> CreateAsync(
        CreateOperationRateLimitingPolicyDto input);

    Task<OperationRateLimitingPolicyDto> UpdateAsync(
        Guid id,
        UpdateOperationRateLimitingPolicyDto input);

    Task DeleteAsync(Guid id);
}
