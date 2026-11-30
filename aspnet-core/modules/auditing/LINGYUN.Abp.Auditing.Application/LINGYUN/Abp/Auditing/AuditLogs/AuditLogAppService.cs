using LINGYUN.Abp.Auditing.Features;
using LINGYUN.Abp.Auditing.Permissions;
using LINGYUN.Abp.AuditLogging;
using LINGYUN.Abp.Exporter;
using Microsoft.AspNetCore.Authorization;
using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.Threading.Tasks;
using Volo.Abp.Application.Dtos;
using Volo.Abp.Features;

namespace LINGYUN.Abp.Auditing.AuditLogs;

[Authorize(AuditingPermissionNames.AuditLog.Default)]
[RequiresFeature(AuditingFeatureNames.Logging.AuditLog)]
public class AuditLogAppService : AuditingExporterApplicationServiceBase<AuditLog, AuditLogDto, AuditLogGetByPagedDto>, IAuditLogAppService
{
    protected IAuditLogManager AuditLogManager { get; }

    public AuditLogAppService(
        IAuditLogManager auditLogManager,
        IExcelExporterProvider exporterProvider)
        : base(exporterProvider)
    {
        AuditLogManager = auditLogManager;

        ExportPolicyName = AuditingPermissionNames.AuditLog.Export;
    }

    public async virtual Task<AuditLogDto?> GetAsync(Guid id)
    {
        var auditLog = await AuditLogManager.GetAsync(id, includeDetails: true);

        return ObjectMapper.Map<AuditLog?, AuditLogDto?>(auditLog);
    }

    public async virtual Task<PagedResultDto<AuditLogDto>> GetListAsync(AuditLogGetByPagedDto input)
    {
        var auditLogCount = await AuditLogManager
            .GetCountAsync(input.StartTime, input.EndTime,
                input.HttpMethod, input.Url, 
                input.UserId, input.UserName, 
                input.ApplicationName, input.CorrelationId,
                input.ClientId, input.ClientIpAddress,
                input.MaxExecutionDuration, input.MinExecutionDuration,
                input.HasException, input.HttpStatusCode);

        var auditLogs = await AuditLogManager
            .GetListAsync(input.Sorting, input.MaxResultCount, input.SkipCount,
            input.StartTime, input.EndTime,
                input.HttpMethod, input.Url, 
                input.UserId, input.UserName, 
                input.ApplicationName, input.CorrelationId,
                input.ClientId, input.ClientIpAddress,
                input.MaxExecutionDuration, input.MinExecutionDuration,
                input.HasException, input.HttpStatusCode, includeDetails: false);

        return new PagedResultDto<AuditLogDto>(auditLogCount,
            ObjectMapper.Map<List<AuditLog>, List<AuditLogDto>>(auditLogs));
    }

    [Authorize(AuditingPermissionNames.AuditLog.Delete)]
    public async virtual Task DeleteAsync([Required] Guid id)
    {
        await AuditLogManager.DeleteAsync(id);
    }

    [Authorize(AuditingPermissionNames.AuditLog.Delete)]
    public async virtual Task DeleteManyAsync(AuditLogDeleteManyInput input)
    {
        await AuditLogManager.DeleteManyAsync(input.Ids);
    }

    protected override string GetExportFileName(AuditLogGetByPagedDto input)
    {
        var now = Clock.Now;
        return $"AuditLogs_{now:yyyyMMdd}_{now:HHmmss}.xlsx";
    }

    protected async override Task<List<AuditLog>> GetEntityListAsync(AuditLogGetByPagedDto input)
    {
        var auditLogCount = await AuditLogManager
            .GetCountAsync(input.StartTime, input.EndTime,
                input.HttpMethod, input.Url,
                input.UserId, input.UserName,
                input.ApplicationName, input.CorrelationId,
                input.ClientId, input.ClientIpAddress,
                input.MaxExecutionDuration, input.MinExecutionDuration,
                input.HasException, input.HttpStatusCode);

        return await AuditLogManager
            .GetListAsync(input.Sorting, (int)auditLogCount, 0,
                input.StartTime, input.EndTime,
                input.HttpMethod, input.Url,
                input.UserId, input.UserName,
                input.ApplicationName, input.CorrelationId,
                input.ClientId, input.ClientIpAddress,
                input.MaxExecutionDuration, input.MinExecutionDuration,
                input.HasException, input.HttpStatusCode, includeDetails: false);
    }
}
