using LINGYUN.Abp.AuditLogging;
using Microsoft.AspNetCore.Authorization;
using System;
using System.Collections.Generic;
using System.Threading.Tasks;
using Volo.Abp.Application.Dtos;
using Volo.Abp.Domain.Entities;
using Volo.Abp.Users;

namespace LINGYUN.Abp.Account;

[Authorize]
public class MySecurityLogAppService : AccountApplicationServiceBase, IMySecurityLogAppService
{
    protected ISecurityLogManager SecurityLogManager { get; }
    public MySecurityLogAppService(ISecurityLogManager securityLogManager)
    {
        SecurityLogManager = securityLogManager;
    }
    public async virtual Task<SecurityLogDto> GetAsync(Guid id)
    {
        var securityLog = await GetOwnAsync(id, includeDetails: true);

        return ObjectMapper.Map<SecurityLog, SecurityLogDto>(securityLog);
    }

    public async virtual Task<PagedResultDto<SecurityLogDto>> GetListAsync(SecurityLogGetListInput input)
    {
        var userId = CurrentUser.GetId();
        var securityLogCount = await SecurityLogManager
            .GetCountAsync(input.StartTime, input.EndTime,
                input.ApplicationName, input.Identity, input.ActionName,
                userId, null, input.ClientId, input.CorrelationId
            );

        var securityLogs = await SecurityLogManager
            .GetListAsync(input.Sorting, input.MaxResultCount, input.SkipCount,
                input.StartTime, input.EndTime,
                input.ApplicationName, input.Identity, input.ActionName,
                userId, null, input.ClientId, input.CorrelationId,
                includeDetails: false
            );

        return new PagedResultDto<SecurityLogDto>(securityLogCount,
            ObjectMapper.Map<List<SecurityLog>, List<SecurityLogDto>>(securityLogs));
    }

    public async virtual Task DeleteAsync(Guid id)
    {
        await GetOwnAsync(id);

        await SecurityLogManager.DeleteAsync(id);
    }

    // 只能访问本人的安全日志, 他人的日志按不存在处理
    protected async virtual Task<SecurityLog> GetOwnAsync(Guid id, bool includeDetails = false)
    {
        var securityLog = await SecurityLogManager.GetAsync(id, includeDetails: includeDetails);
        if (securityLog == null || securityLog.UserId != CurrentUser.GetId())
        {
            throw new EntityNotFoundException(typeof(SecurityLog), id);
        }

        return securityLog;
    }
}
