using Asp.Versioning;
using LINGYUN.Abp.Auditing.Permissions;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System;
using System.Threading.Tasks;
using Volo.Abp;
using Volo.Abp.Application.Dtos;
using Volo.Abp.AspNetCore.Mvc;
using Volo.Abp.Content;

namespace LINGYUN.Abp.Auditing.AuditLogs;

[RemoteService(Name = AuditingRemoteServiceConsts.RemoteServiceName)]
[Area("auditing")]
[ControllerName("entity-changes")]
[Route($"api/{AuditingRemoteServiceConsts.ModuleName}/entity-changes")]
[Authorize(AuditingPermissionNames.AuditLog.Default)]
public class EntityChangesController : AbpControllerBase, IEntityChangesAppService
{
    protected IEntityChangesAppService EntityChangeAppService { get; }

    public EntityChangesController(
        IEntityChangesAppService entityChangeAppService)
    {
        EntityChangeAppService = entityChangeAppService;
    }

    [HttpGet]
    [Route("{id}")]
    public virtual Task<EntityChangeDto?> GetAsync(Guid id)
    {
        return EntityChangeAppService.GetAsync(id);
    }

    [HttpGet]
    public virtual Task<PagedResultDto<EntityChangeDto>> GetListAsync(EntityChangeGetByPagedDto input)
    {
        return EntityChangeAppService.GetListAsync(input);
    }

    [HttpGet]
    [Route("with-username/{id}")]
    public virtual Task<EntityChangeWithUsernameDto?> GetWithUsernameAsync(Guid id)
    {
        return EntityChangeAppService.GetWithUsernameAsync(id);
    }

    [HttpGet]
    [Route("with-username")]
    public virtual Task<ListResultDto<EntityChangeWithUsernameDto>> GetWithUsernameAsync(EntityChangeGetWithUsernameDto input)
    {
        return EntityChangeAppService.GetWithUsernameAsync(input);
    }

    [HttpGet("export")]
    [Authorize(AuditingPermissionNames.AuditLog.Export)]
    public virtual Task<IRemoteStreamContent> ExportAsync(EntityChangeGetByPagedDto input)
    {
        return EntityChangeAppService.ExportAsync(input);
    }
}
