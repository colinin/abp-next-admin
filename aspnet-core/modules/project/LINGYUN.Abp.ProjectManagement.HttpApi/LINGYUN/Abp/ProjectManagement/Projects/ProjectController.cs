using LINGYUN.Abp.ProjectManagement.Permissions;
using LINGYUN.Abp.ProjectManagement.Projects;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using System;
using System.Collections.Generic;
using System.Runtime.CompilerServices;
using System.Threading;
using System.Threading.Tasks;
using Volo.Abp;
using Volo.Abp.Application.Dtos;
using Volo.Abp.Content;

namespace LINGYUN.Abp.ProjectManagement.Projects;

[Controller]
[Authorize(AbpProjectManagementPermissions.Projects.Default)]
[RemoteService(Name = AbpProjectManagementRemoteServiceConsts.RemoteServiceName)]
[Area(AbpProjectManagementRemoteServiceConsts.ModuleName)]
[Route("api/project-management/projects")]
public class ProjectController : AbpProjectManagementControllerBase, IProjectAppService
{
    protected IProjectAppService ProjectAppService { get; }

    public ProjectController(IProjectAppService projectAppService)
    {
        ProjectAppService = projectAppService;
    }

    [HttpGet]
    [Route("{id}")]
    public virtual Task<ProjectDto> GetAsync(Guid id)
    {
        return ProjectAppService.GetAsync(id);
    }

    [HttpGet]
    public virtual Task<PagedResultDto<ProjectDto>> GetListAsync(GetProjectPagedListInput input)
    {
        return ProjectAppService.GetListAsync(input);
    }

    [Authorize(AbpProjectManagementPermissions.Projects.Create)]
    [HttpPost]
    public virtual Task<ProjectDto> CreateAsync(CreateProjectDto input)
    {
        return ProjectAppService.CreateAsync(input);
    }

    [Authorize(AbpProjectManagementPermissions.Projects.Update)]
    [HttpPut]
    [Route("{id}")]
    public virtual Task<ProjectDto> UpdateAsync(Guid id, UpdateProjectDto input)
    {
        return ProjectAppService.UpdateAsync(id, input);
    }

    [Authorize(AbpProjectManagementPermissions.Projects.Delete)]
    [HttpDelete]
    [Route("{id}")]
    public virtual Task DeleteAsync(Guid id)
    {
        return ProjectAppService.DeleteAsync(id);
    }

    [Authorize(AbpProjectManagementPermissions.Projects.Build)]
    [HttpPost]
    [Route("{id}/build")]
    [Produces("text/event-stream")]
    public virtual async Task BuildAsync(Guid id)
    {
        Response.ContentType = "text/event-stream";
        Response.Headers.CacheControl = "no-cache";

        try
        {
            await foreach (var message in ProjectAppService.BuildAsync(id, HttpContext.RequestAborted))
            {
                await WriteServerSentEventAsync("message", message);
            }

            var project = await ProjectAppService.GetAsync(id);
            await WriteServerSentEventAsync("complete", ((int)project.Status).ToString());
        }
        catch (OperationCanceledException)
        {
            // 客户端已断开
        }
        finally
        {
            await Response.CompleteAsync();
        }
    }

    [Authorize(AbpProjectManagementPermissions.Projects.GenerateView)]
    [HttpPost]
    [Route("{id}/generate-view")]
    public virtual Task<ProjectViewGenerateResultDto> GenerateViewAsync(Guid id, ProjectViewGenerateDto input)
    {
        return ProjectAppService.GenerateViewAsync(id, input);
    }

    protected async virtual Task WriteServerSentEventAsync(string eventName, string message)
    {
        var data = message.Replace("\r", string.Empty).Replace("\n", " ");

        await Response.WriteAsync($"event: {eventName}\ndata: {data}\n\n");
        await Response.Body.FlushAsync();
    }

    async IAsyncEnumerable<string> IProjectAppService.BuildAsync(
        Guid id,
        [EnumeratorCancellation] CancellationToken cancellationToken)
    {
        await foreach (var message in ProjectAppService.BuildAsync(id, cancellationToken))
        {
            yield return message;
        }
    }

    [HttpGet]
    [Route("{id}/logs")]
    public virtual Task<ListResultDto<ProjectBuildLogDto>> GetBuildLogsAsync(Guid id)
    {
        return ProjectAppService.GetBuildLogsAsync(id);
    }

    [HttpGet]
    [Route("{id}/items")]
    public virtual Task<ListResultDto<ProjectItemDto>> GetItemsAsync(Guid id)
    {
        return ProjectAppService.GetItemsAsync(id);
    }

    [Authorize(AbpProjectManagementPermissions.Projects.Download)]
    [HttpGet]
    [Route("{id}/download")]
    public virtual Task<IRemoteStreamContent> DownloadAsync(Guid id)
    {
        return ProjectAppService.DownloadAsync(id);
    }
}
