using LINGYUN.Abp.ProjectManagement.Permissions;
using LINGYUN.Abp.ProjectManagement.Templates;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using System;
using System.Threading.Tasks;
using Volo.Abp;
using Volo.Abp.Application.Dtos;
using Volo.Abp.Content;

namespace LINGYUN.Abp.ProjectManagement.Templates;

[Controller]
[Authorize(AbpProjectManagementPermissions.Templates.Default)]
[RemoteService(Name = AbpProjectManagementRemoteServiceConsts.RemoteServiceName)]
[Area(AbpProjectManagementRemoteServiceConsts.ModuleName)]
[Route("api/project-management/templates")]
public class TemplateController : AbpProjectManagementControllerBase, ITemplateAppService
{
    protected ITemplateAppService TemplateAppService { get; }

    public TemplateController(ITemplateAppService templateAppService)
    {
        TemplateAppService = templateAppService;
    }

    [HttpGet]
    [Route("{id}")]
    public virtual Task<TemplateDto> GetAsync(Guid id)
    {
        return TemplateAppService.GetAsync(id);
    }

    [HttpGet]
    public virtual Task<PagedResultDto<TemplateDto>> GetListAsync(GetTemplatePagedListInput input)
    {
        return TemplateAppService.GetListAsync(input);
    }

    [Authorize(AbpProjectManagementPermissions.Templates.Create)]
    [HttpPost]
    public virtual Task<TemplateDto> CreateAsync(TemplateCreateDto input)
    {
        return TemplateAppService.CreateAsync(input);
    }

    [Authorize(AbpProjectManagementPermissions.Templates.Update)]
    [HttpPut]
    [Route("{id}")]
    public virtual Task<TemplateDto> UpdateAsync(Guid id, TemplateUpdateDto input)
    {
        return TemplateAppService.UpdateAsync(id, input);
    }

    [Authorize(AbpProjectManagementPermissions.Templates.Delete)]
    [HttpDelete]
    [Route("{id}")]
    public virtual Task DeleteAsync(Guid id)
    {
        return TemplateAppService.DeleteAsync(id);
    }

    [Authorize(AbpProjectManagementPermissions.Templates.Update)]
    [HttpPost]
    [Route("{id}/package")]
    [Consumes("multipart/form-data")]
    public virtual async Task<TemplateDto> UploadPackageAsync(Guid id, IFormFile file)
    {
        return await TemplateAppService.UploadPackageAsync(
            id,
            new RemoteStreamContent(file.OpenReadStream(), file.FileName, file.ContentType));
    }

    async Task<TemplateDto> ITemplateAppService.UploadPackageAsync(Guid id, IRemoteStreamContent file)
    {
        return await TemplateAppService.UploadPackageAsync(id, file);
    }
}
